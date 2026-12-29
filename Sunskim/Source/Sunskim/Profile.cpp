#include "Orbit.h"
#include "Misc/Crc.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Serialization/MemoryReader.h"
#include "Serialization/MemoryWriter.h"
#include "HAL/FileManager.h"

namespace Sun
{
namespace
{
constexpr uint32 FileSignature=0x534B4D07;
constexpr int PayloadBytes=Cells/8;
bool Intact(const TArray<uint8>& Data)
{
    if(Data.Num()<=PayloadBytes||Data.Num()>PayloadBytes+2048) return false;
    uint32 Signature=0,Sum=0;
    FMemory::Memcpy(&Signature,Data.GetData(),4);
    FMemory::Memcpy(&Sum,Data.GetData()+Data.Num()-4,4);
    return Signature==FileSignature&&Sum==FCrc::MemCrc32(Data.GetData(),Data.Num()-4);
}
FString SlotName(const FString& Name)
{
    return FPaths::ProjectSavedDir()/TEXT("SaveGames")/(FPaths::MakeValidFileName(Name)+TEXT(".sun"));
}
}
void FOrbit::Pack(TArray<uint8>& Bytes) const
{
    Bytes.Init(0,PayloadBytes);
    for(int j=0;j<Cells;++j)
        if(CellsLeft[j]==0) Bytes[j>>3]|=1u<<(j&7);
}
bool FOrbit::Unpack(const TArray<uint8>& Bytes)
{
    if(Bytes.Num()!=PayloadBytes) return false;
    RestoreSurface();
    for(int j=0;j<Cells;++j) if((Bytes[j>>3]>>(j&7))&1) Expose(j,false);
    return true;
}
bool FOrbit::Save(const FPilot& Who,const FString& Slot) const
{
    if(Slot.IsEmpty()||!Who.Valid()||!Gear.Valid()||CellsLeft.Num()!=Cells) return false;
    FEquipment G=Gear;
    FPilot P=Who;
    TArray<uint8> Record,Bits;
    Pack(Bits);
    uint32 Magic=FileSignature;
    int Num=Depots.Num();
    double Time=Elapsed;
    FMemoryWriter Ar(Record,true);
    Ar<<Magic<<Time;
    P.Serialize(Ar);
    G.Serialize(Ar);
    Ar<<Num;
    for(const FVector& D:Depots) { FVector V=D; Ar<<V; }
    Ar.Serialize(Bits.GetData(),Bits.Num());
    uint32 Sum=FCrc::MemCrc32(Record.GetData(),Record.Num());
    Ar<<Sum;
    Ar.Close();
    FString Dest=SlotName(Slot), Tmp=Dest+TEXT(".pending"), Backup=Dest+TEXT(".previous");
    IFileManager& Files=IFileManager::Get();
    Files.MakeDirectory(*FPaths::GetPath(Dest),true);
    if(!FFileHelper::SaveArrayToFile(Record,*Tmp)) return false;
    // Never copy a damaged primary over the recovered backup.
    const int64 OldSize=Files.FileSize(*Dest);
    if(OldSize>PayloadBytes&&OldSize<=PayloadBytes+2048)
    {
        TArray<uint8> Before;
        if(FFileHelper::LoadFileToArray(Before,*Dest)&&Intact(Before)) Files.Copy(*Backup,*Dest,true);
    }
    return Files.Move(*Dest,*Tmp,true,true);
}
bool FOrbit::Load(FPilot& Who,const FString& Slot)
{
    if(Slot.IsEmpty()) return false;
    for(const FString& Path:{SlotName(Slot),SlotName(Slot)+TEXT(".pending"),SlotName(Slot)+TEXT(".previous")})
    {
        TArray<uint8> Record;
        int64 Size=IFileManager::Get().FileSize(*Path);
        if(Size<=PayloadBytes||Size>PayloadBytes+2048||!FFileHelper::LoadFileToArray(Record,*Path)) continue;
        if(!Intact(Record)) continue;
        FMemoryReader Ar(Record,true);
        FPilot P;
        FEquipment G;
        uint32 Magic=0;
        int Num=0;
        double Time=0;
        Ar<<Magic<<Time;
        if(Magic!=FileSignature || !FMath::IsFinite(Time)||Time<0) continue;
        P.Serialize(Ar);
        G.Serialize(Ar);
        Ar<<Num;
        if(!P.Valid()||!G.Valid()||P.Tool>G.Tools||P.Vehicle>G.Vehicles||Num<1||Num>MaxBeacons+1) continue;
        TArray<FVector> Positions;
        bool Good=true;
        for(int i=0;i<Num;++i)
        {
            FVector V=FVector::ZeroVector; Ar<<V;
            if(V.ContainsNaN()||!V.IsNormalized()) Good=false;
            Positions.Add(V);
        }
        if(!Good||Ar.IsError()||Ar.TotalSize()-Ar.Tell()!=PayloadBytes+4||!Positions[0].Equals(Home(),.0001)) continue;
        TArray<uint8> Bits;
        Bits.SetNumUninitialized(PayloadBytes);
        Ar.Serialize(Bits.GetData(),PayloadBytes);
        if(Ar.IsError()) continue;
        BakeSites();
        Unpack(Bits);
        Depots=MoveTemp(Positions);
        for(int i=1;i<Depots.Num();++i) Blocks.Add({Depots[i],94,360});
        Gear=G; Who=P; Elapsed=Time;
        return true;
    }
    return false;
}
}
