#pragma once
#include "CoreMinimal.h"

namespace Sun
{
// Model-local dimensions and attachment points from Art/*/RigV2.json.
// The origin for a standing pilot or vehicle is the ground under its centre.
constexpr int ToolCount=8, VehicleCount=6;
constexpr double EyeHeight=173.;
struct FToolRig
{
    double HeadX;
    double TipX;
    bool bTransverse;
};
struct FVehicleRig
{
    const TCHAR* Asset;
    FVector Size;
    double Intake;
    double ProbeX,ProbeY;
    double Steer,Bank;
    double WheelScale,WheelRadius,DiscScale;
    FVector Chase,ChaseAim,Clean,CleanAim;
    TArray<FVector> Wheels;
    TArray<FVector> Discs;
    TArray<int> Spin;
    bool Hover() const { return Bank!=0; }
};
const FToolRig& ToolRig(int Tool);
const FVehicleRig& VehicleRig(int Vehicle);
inline bool Hovercraft(int Vehicle) { return Vehicle==2 || Vehicle==6; }
}
