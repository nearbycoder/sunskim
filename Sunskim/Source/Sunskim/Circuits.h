#pragma once
#include "Orbit.h"

namespace Sun::Circuit
{
inline constexpr int Count=Sectors;
inline constexpr int Gates=12;
const TCHAR* RouteName(int Sector);
// All times belong to the local pilot. Neither lap state nor records are sent
// over the network or stored in a save of the host's moon.
struct FRoute
{
    FVector Points[Gates]={};
    int Meters=0;
    void Prepare(const FOrbit& Orb,int Sector);
    static bool ClearAt(const FOrbit& Orb,const FVector& P);
};
struct FLap
{
    int Sector=INDEX_NONE;
    int Next=0;
    double Seconds=0;
    FVector Previous=FVector::UpVector;
    bool Active() const {return Sector!=INDEX_NONE;}
    void Mark(int Index,const FVector& Up);
    void Clear() {Sector=INDEX_NONE;Next=0;Seconds=0.;}
    void Reset(const FVector& Up) {Previous=Up;Next=0;Seconds=0.;}
    bool Advance(const FRoute& Route,const FVector& Up,double Dt);
    int Milliseconds() const {return FMath::RoundToInt(FMath::Clamp(Seconds*1000.,0.,2147483647.));}
};
FString TimeLabel(int Ms,bool Full=false);
}
