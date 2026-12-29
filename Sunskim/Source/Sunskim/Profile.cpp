#include "Orbit.h"
#include "Async/Async.h"
#include "Misc/Crc.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Misc/Compression.h"
#include "Misc/CommandLine.h"
#include "Serialization/MemoryReader.h"
#include "Serialization/MemoryWriter.h"
#include "HAL/FileManager.h"

namespace Sun
{
namespace
{
constexpr uint32 FileSignature=0x32534B56; // VKS2
constexpr int MaxRecord=SurfaceBytes+32768;
bool Intact(const TArray<uint8>& Data)
{
    if(Data.Num()<230||Data.Num()>MaxRecord) return false;
    uint32 Signature=0,Sum=0;
    FMemory::Memcpy(&Signature,Data.GetData(),4);
    FMemory::Memcpy(&Sum,Data.GetData()+Data.Num()-4,4);
    return Signature==FileSignature&&Sum==FCrc::MemCrc32(Data.GetData(),Data.Num()-4);
}
FString SlotName(const FString& Name)
{
    FString Path=FPaths::ProjectSavedDir()/TEXT("SaveGames");
#if !UE_BUILD_SHIPPING
    FString TestDir;
    if(Name.StartsWith(TEXT("SunskimTest_"))&&FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),TestDir))
        Path=TestDir/TEXT("SaveGames");
#endif
    return Path/(FPaths::MakeValidFileName(Name)+TEXT(".sun"));
}
void EncodeBits(TArray<uint8>& Out,const TArray<uint8>& Bits)
{
    const int Start=Out.Num();
    int64 Capacity=0;
    if(FCompression::CompressMemoryBound(NAME_Zlib,Capacity,Bits.Num()))
    {
        Out.AddUninitialized(int(Capacity)+1);
        if(FCompression::CompressMemory(NAME_Zlib,Out.GetData()+Start+1,Capacity,Bits.GetData(),int64(Bits.Num()),COMPRESS_BiasSpeed)
            &&Capacity<Bits.Num())
        {
            Out[Start]=1;
            Out.SetNum(Start+int(Capacity)+1,EAllowShrinking::No);
            return;
        }
        Out.SetNum(Start,EAllowShrinking::No);
    }
    Out.Add(0);Out.Append(Bits);
}
bool StoreRecord(TArray<uint8>& Record,const TArray<uint8>& Bits,const FString& Dest)
{
    EncodeBits(Record,Bits);
    uint32 Sum=FCrc::MemCrc32(Record.GetData(),Record.Num());
    Record.Append(reinterpret_cast<uint8*>(&Sum),sizeof(Sum));
    const FString Tmp=Dest+TEXT(".pending"),Backup=Dest+TEXT(".previous");
    IFileManager& Files=IFileManager::Get();
    Files.MakeDirectory(*FPaths::GetPath(Dest),true);
    if(!FFileHelper::SaveArrayToFile(Record,*Tmp)) return false;
    const int64 OldSize=Files.FileSize(*Dest);
    if(OldSize>0&&OldSize<=MaxRecord)
    {
        TArray<uint8> Before;
        if(FFileHelper::LoadFileToArray(Before,*Dest)&&Intact(Before)) Files.Copy(*Backup,*Dest,true);
    }
    return Files.Move(*Dest,*Tmp,true,true);
}
}
void FOrbit::Pack(TArray<uint8>& Bytes) const
{
    Bytes.Reset();
    EncodeBits(Bytes,Cleared);
}
bool FOrbit::Unpack(const TArray<uint8>& Bytes)
{
    if(Bytes.Num()<=1||Bytes.Num()>SurfaceBytes+1) return false;
    TArray<uint8> Bits;
    Bits.SetNumZeroed(SurfaceBytes);
    if(Bytes[0]==1)
    {
        if(!FCompression::UncompressMemory(NAME_Zlib,Bits.GetData(),SurfaceBytes,Bytes.GetData()+1,Bytes.Num()-1)) return false;
    }
    else if(Bytes[0]==0&&Bytes.Num()==SurfaceBytes+1) FMemory::Memcpy(Bits.GetData(),Bytes.GetData()+1,SurfaceBytes);
    else return false;
    RestoreSurface();
    Cleared=MoveTemp(Bits);
    // Bin boundaries are byte-aligned. Restore whole bytes and update each
    // aggregate once per bin, even for a nearly completed campaign.
    for(int I=0;I<Regions.Num();++I)
    {
        auto& B=Regions[I];
        int Base=RegionStart(I),Taken=0;
        for(int Y=0;Y<Bin;++Y)
        for(int X=0;X<Bin;X+=8)
        {
            const int Id=Base+Y*Side+X;
            uint8 Byte=Cleared[Id>>3];
            if(!Byte) continue;
            Taken+=FMath::CountBits(uint32(Byte));
            if(Byte==255&&B.Initial==Bin*Bin) {FMemory::Memzero(&CellsLeft[Id],8);continue;}
            while(Byte)
            {
                int Bit=FMath::CountTrailingZeros(uint32(Byte));
                if(Seed[Id+Bit]!=1) {RestoreSurface();return false;}
                CellsLeft[Id+Bit]=0;
                Byte&=Byte-1;
            }
        }
        B.Left-=Taken;Sections[B.Parent].Left-=Taken;
        Sites[B.Site].Left-=Taken;Parts[I/BinsPerFace].Left-=Taken;
        Remaining-=Taken;
    }
    return true;
}
TFuture<bool> FOrbit::SaveAsync(const FPilot& Who,const FString& Slot) const
{
    if(Slot.IsEmpty()||!Who.Valid()||!Gear.Valid()||Cleared.Num()!=SurfaceBytes
        ||!Gear.HasTool(Who.Tool)||!Gear.HasRig(Who.Vehicle)||Gear.Shipped+InTransit()+Who.Load+Polished!=Cleaned())
        return MakeFulfilledPromise<bool>(false).GetFuture();
    FEquipment G=Gear;FPilot P=Who;
    TArray<uint8> Record;
    FMemoryWriter Ar(Record,true);
    uint32 Magic=FileSignature;
    int Surface=Total,Done=Cleaned(),Tail=Polished;
    double Time=Elapsed,Active=ActiveSeconds;
    Ar<<Magic<<Surface<<Done<<Tail<<Time<<Active;
    P.Serialize(Ar);G.Serialize(Ar);
    int Stations=Depots.Num()-Sectors,Conveyors=Lines.Num(),Shipments=Freight.Num();
    Ar<<Stations<<Conveyors<<Shipments;
    for(int I=Sectors;I<Depots.Num();++I) {FVector V=Depots[I];Ar<<V;}
    for(const auto& L:Lines)
    {
        FBelt Copy;
        Copy.Intake=L.Intake;Copy.Outlet=L.Outlet;Copy.Next=L.Next;Copy.Depot=L.Depot;
        Copy.Serialize(Ar);
    }
    for(auto LoadOnBelt:Freight) LoadOnBelt.Serialize(Ar);
    Ar.Close();
    // This is a coherent game-thread snapshot. Only the small packed bits
    // and the record cross threads, never a live pilot, world or UObject.
    return Async(EAsyncExecution::ThreadPool,[Record=MoveTemp(Record),Bits=Cleared,Dest=SlotName(Slot)]() mutable
    {
        return StoreRecord(Record,Bits,Dest);
    });
}
bool FOrbit::Save(const FPilot& Who,const FString& Slot) const
{
    return SaveAsync(Who,Slot).Get();
}
bool FOrbit::Load(FPilot& Who,const FString& Slot)
{
    if(Slot.IsEmpty()) return false;
    for(const FString& Path:{SlotName(Slot),SlotName(Slot)+TEXT(".pending"),SlotName(Slot)+TEXT(".previous")})
    {
        TArray<uint8> Record;
        int64 Size=IFileManager::Get().FileSize(*Path);
        if(Size<230||Size>MaxRecord||!FFileHelper::LoadFileToArray(Record,*Path)||!Intact(Record)) continue;
        FMemoryReader Ar(Record,true);
        FPilot P;FEquipment G;
        uint32 Magic=0;
        int Surface=0,Done=0,Tail=0;
        double Time=0.,Active=0.;
        Ar<<Magic<<Surface<<Done<<Tail<<Time<<Active;
        if(Magic!=FileSignature||Surface!=Total||Done<0||Done>Total||Tail<0||Tail>Total-Campaign::Threshold(Total,Campaign::Grades)
            ||(Tail>0&&Done!=Total)||!FMath::IsFinite(Time)||Time<0||!FMath::IsFinite(Active)||Active<0) continue;
        P.Serialize(Ar);G.Serialize(Ar);
        int Stations=0,Conveyors=0,Shipments=0;
        Ar<<Stations<<Conveyors<<Shipments;
        if(Ar.IsError()||!P.Valid()||!G.Valid()||!G.HasTool(P.Tool)||!G.HasRig(P.Vehicle)
            ||G.Grade!=Campaign::GradeFor(Total,Done)||G.Purchased()>Campaign::RanksFor(Total,Done)
            ||Stations<0||Stations>Campaign::RelayKits(G.Grade)||Conveyors<0||Conveyors>Campaign::BeltKits(G.Grade)
            ||Shipments<0||Shipments>MaxFreight) continue;
        bool Good=true;
        TArray<FVector> Positions(Depots.GetData(),Sectors);
        for(int I=0;I<Stations;++I)
        {
            FVector V=FVector::ZeroVector;Ar<<V;
            if(V.ContainsNaN()||!V.IsNormalized()) Good=false;
            Positions.Add(V);
        }
        TArray<FBelt> Routes;
        for(int I=0;I<Conveyors&&Good;++I)
        {
            FBelt L;L.Serialize(Ar);
            if(Ar.IsError()||!L.Intake.IsNormalized()||!L.Outlet.IsNormalized()||L.Next<INDEX_NONE||L.Next>=I||!Positions.IsValidIndex(L.Depot)
                ||(L.Next>=0&&(Routes[L.Next].Depot!=L.Depot||!Routes[L.Next].Intake.Equals(L.Outlet,.00001))))
            {Good=false;break;}
            const double D=Distance(L.Intake,L.Outlet);
            if(D<453.||D>Campaign::BeltLength(G.Grade,G.R)*100.+10.) {Good=false;break;}
            L.Layout();Routes.Add(MoveTemp(L));
        }
        TArray<FLoad> Parcels;
        int64 Accounted=int64(G.Shipped)+P.Load+Tail;
        for(int I=0;I<Shipments&&Good;++I)
        {
            FLoad C;C.Serialize(Ar);
            if(Ar.IsError()||!Routes.IsValidIndex(C.Line)||C.Amount<=0||C.Amount>Campaign::Hopper(G.Grade,G.R)
                ||!FMath::IsFinite(C.Along)||C.Along<0||C.Along>Routes[C.Line].Length()+.01)
            {Good=false;break;}
            Parcels.Add(C);Accounted+=C.Amount;
        }
        const int64 Payload=Ar.TotalSize()-Ar.Tell()-4;
        if(!Good||Ar.IsError()||Accounted!=Done||Payload<2||Payload>SurfaceBytes+1) continue;
        TArray<uint8> Bytes(Record.GetData()+Ar.Tell(),int(Payload));
        if(!Unpack(Bytes)||Cleaned()!=Done) {RestoreSurface();continue;}
        Depots=MoveTemp(Positions);Lines=MoveTemp(Routes);Freight=MoveTemp(Parcels);
        Gear=G;RebuildBlocks();++LayoutVersion;
        Who=P;Elapsed=Time;ActiveSeconds=Active;Polished=Tail;
        return true;
    }
    return false;
}
}
