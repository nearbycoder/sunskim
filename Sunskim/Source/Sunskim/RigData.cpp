#include "RigData.h"

namespace Sun
{
const FToolRig& ToolRig(int Tool)
{
    static constexpr FToolRig Heads[]={
        {72,81,true},
        {62,77,false},
        {29,68,false},
        {55,80,false},
        {80,88,true},
        {41,74,false},
        {67,83,true},
        {64,85,false},
    };
    static_assert(UE_ARRAY_COUNT(Heads)==ToolCount);
    return Heads[FMath::Clamp(Tool,0,ToolCount-1)];
}
const FVehicleRig& VehicleRig(int Vehicle)
{
    static const FVehicleRig Fleet[]={
        {TEXT("Fleet/buggy"),FVector(330,210,130),140,74,77,0.255,0,1,34,1,
            FVector(-520,0,420),FVector(155,0,50),FVector(-220,0,735),FVector(115,0,55),
            {FVector(-75,-76,34),FVector(-75,76,34),FVector(57,-76,34),FVector(57,76,34)},
            {FVector(140,-52.5,10),FVector(140,52.5,10)},{1,-1}},
        {TEXT("Fleet/hover"),FVector(440,500,150),155,154,191,0,0.1134464,0,0,1,
            FVector(-705,0,520),FVector(195,0,45),FVector(-440,0,910),FVector(135,0,50),
            {},
            {FVector(-4,-146,82),FVector(-4,146,82)},{-1,1}},
        {TEXT("Fleet/scout"),FVector(350,180,125),151,83,48,0.28,0,1,34,1,
            FVector(-500,0,410),FVector(145,0,48),FVector(-230,0,700),FVector(95,0,50),
            {FVector(-103,0,34),FVector(63,-70,34),FVector(63,70,34)},
            {FVector(151,0,10)},{1}},
        {TEXT("Fleet/hauler"),FVector(430,230,165),177,119,88,0.235,0,1,34,1,
            FVector(-650,0,530),FVector(165,0,60),FVector(-315,0,900),FVector(115,0,60),
            {FVector(-145,-88,34),FVector(-145,88,34),FVector(-50,-88,34),FVector(-50,88,34),FVector(91,-88,34),FVector(91,88,34)},
            {FVector(177,-52.5,10),FVector(177,52.5,10)},{1,-1}},
        {TEXT("Fleet/combine"),FVector(480,360,185),206,113,110,0.2,0,1.4,47.6,1.1,
            FVector(-750,0,570),FVector(195,0,65),FVector(-355,0,1030),FVector(130,0,70),
            {FVector(-120,-110,47.6),FVector(-120,110,47.6),FVector(88,-110,47.6),FVector(88,110,47.6)},
            {FVector(206,-114,11),FVector(206,0,11),FVector(206,114,11)},{1,-1,1}},
        {TEXT("Fleet/skimmer"),FVector(500,680,160),165,160,245,0,0.1,0,0,0.8,
            FVector(-835,0,610),FVector(215,0,60),FVector(-465,0,1090),FVector(155,0,65),
            {},
            {FVector(54,-108,74),FVector(54,108,74),FVector(-68,-222,82),FVector(-68,222,82)},{-1,1,1,-1}},
    };
    static_assert(UE_ARRAY_COUNT(Fleet)==VehicleCount);
    return Fleet[FMath::Clamp(Vehicle,1,VehicleCount)-1];
}
}
