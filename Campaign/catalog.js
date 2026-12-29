// This file is the equipment and milestone source for both runtimes.
// All measures are SI. A grade adds permanent hardware. A rank is a choice
// about how to tune it. The two kinds of progression never replace each other.
export const tools = ['Whisk broom','Spin mop','Vortex','Sun lance','Split broom','Twin extractor','Magnetic rake','Plasma array'];
export const vehicles = ['On foot','Bumble','Manta','Kestrel','Mule','Strata','Aurora'];
export const tracks = [
  ['Brush span','Widen every broom and vehicle intake.'],
  ['Filter mesh','Process more dust per second on every pass.'],
  ['Cargo tank','Pack more dust before each delivery.'],
  ['Drive train','Move faster on foot and in every vehicle.'],
  ['Jet cells','Extend sustained flight and hover time.'],
  ['Heat sinks','Recharge flight cells faster on the ground.'],
  ['Servos','Accelerate, turn and brake more sharply.'],
  ['Survey lens','Keep dust and core markers active longer.'],
  ['Belt frame','Reach more distant relays and hoppers.'],
  ['Rollers','Move every shipment along the belts faster.'],
  ['Hopper bins','Queue larger shipments on each line.'],
  ['Drone optics','Expand the search radius of wing drones.']
];
// Tool and vehicle IDs correspond to the local meshes in Art/*/RigV2.json.
// A bonus is the actual additional equipment stat, not a UI-only badge.
const tool=(id,info)=>[tools[id],info,'tool',id];
const rig=(id,info)=>[vehicles[id],info,'rig',id];
export const milestones = [
  ['First light','Sweep, deliver to the relay and tune your kit.'],
  tool(4,'Rake a wider path with a split bristle head.'),
  ['Jet boots','Hold jump on foot to fly. Land to recharge.','jet',1.55],
  ['Relay station','Build a permanent shipping point in the field.','relay',1],
  tool(1,'Twin spinning discs pull in dust at a distance.'),
  ['Cinch pack','Carry 4,000 more dust in every load.','cargo',4000],
  ['Transfer spur','Lay three extra conveyors from any inlet.','belts',3],
  rig(1,'Drive a four-wheel sweeper with a twin brush.'),
  ['Field winding','Extend conveyor reach by 24 metres.','length',24],
  tool(6,'Lift a broad strip with a magnetic comb.'),
  ['Horizon scan','Track cores and dust for 8 extra seconds.','scan',8],
  ['Firefly','A scout drone collects missed dust as you work.','drones',1],
  ['Twin beacons','Build two more field relays.','relay',2],
  tool(2,'Use suction to reach dust beyond obstacles.'),
  ['Capillary liners','Carry 6,000 more dust in each load.','cargo',6000],
  rig(3,'Ride a fast trike with tight steering.'),
  ['Coil drive','Roll conveyor cargo 3 metres faster per second.','rollers',3],
  ['Low-gravity fins','Extend every boosted flight by 0.9 seconds.','jet',.9],
  ['Switchyard','Build five more conveyor branches.','belts',5],
  ['Diffuser vanes','Add 9% of base span to every intake.','width',.09],
  ['Ridge stations','Build two more field relays.','relay',2],
  ['Feeder stacks','Add 60,000 storage to every hopper.','hopper',60000],
  ['Flight leader','A second drone joins the sweep.','drones',1],
  tool(5,'Draw from a distance with a pair of axial fans.'),
  ['Solar fabric','Carry 10,000 more dust in every load.','cargo',10000],
  ['Servo clutch','Add 14% to steering and brake response.','steer',.14],
  rig(2,'Glide laterally over outcrops on twin lift fans.'),
  ['Interchange','Build six more conveyor branches.','belts',6],
  ['Flare packs','Gain 12% more flight charge per second.','regen',.12],
  ['Sunward link','Extend conveyor reach by 30 metres.','length',30],
  ['Transit domes','Build three more field relays.','relay',3],
  ['Prism wings','Expand drone search by 3 metres.','droneRange',3],
  tool(3,'Aim a focused beam across a long stretch of glass.'),
  ['Flywheel','Add 12% of base speed while boosting.','boost',.12],
  ['Silo banks','Add 90,000 storage to every hopper.','hopper',90000],
  ['Long haul','Roll conveyor cargo 4 metres faster per second.','rollers',4],
  rig(4,'Move heavy loads with a six-wheel hauler.'),
  ['Surface link','Build seven more conveyor branches.','belts',7],
  ['Rim mirrors','Add 10% of base span to every intake.','width',.10],
  ['Moth wing','A third drone recovers missed dust.','drones',1],
  ['Crater stations','Build three more field relays.','relay',3],
  ['Vacuum liners','Carry 14,000 more dust in every load.','cargo',14000],
  ['Rangefinder','Extend handheld reach by 1.5 metres.','reach',1.5],
  ['Lift vanes','Add 1.2 seconds to sustained flight.','jet',1.2],
  ['Span bridge','Extend conveyor reach by 36 metres.','length',36],
  ['Night shift','Track cores and dust for 14 extra seconds.','scan',14],
  rig(5,'Strip wide rows with three independent brushes.'),
  ['Arterial loop','Build eight more conveyor branches.','belts',8],
  ['Vector drive','Add 15% to steering and brake response.','steer',.15],
  ['Shelf stations','Build three more field relays.','relay',3],
  ['Flux gate','Roll conveyor cargo 5 metres faster per second.','rollers',5],
  tool(7,'Project a broad solar field from high above the dust.'),
  ['Crown bins','Add 120,000 storage to every hopper.','hopper',120000],
  ['Halo optics','Expand drone search by 4 metres.','droneRange',4],
  ['Vacuum lattice','Carry 18,000 more dust in every load.','cargo',18000],
  ['Sunburst','Add 14% of base speed while boosting.','boost',.14],
  ['Meridian loop','Build nine more conveyor branches.','belts',9],
  ['Cooled cells','Gain 15% more flight charge per second.','regen',.15],
  ['Polar stations','Build four more field relays.','relay',4],
  ['Light catcher','Add 14% of base span to every intake.','width',.14],
  rig(6,'Fly on four rotors with the widest intake.'),
  ['Causeway','Extend conveyor reach by 45 metres.','length',45],
  ['Overdrive','Roll conveyor cargo 6 metres faster per second.','rollers',6],
  ['Crescent loop','Build eleven more conveyor branches.','belts',11],
  ['High orbit','Add 1.5 seconds to sustained flight.','jet',1.5],
  ['Glass prism','Add 2 m of tool reach and 14 m of drone range.','reach',2,'droneRange',14],
  ['Eclipse stations','Build the last six field relays.','relay',6],
  ['Moon vault','Carry 24,000 more dust in every load.','cargo',24000],
  ['Far side loop','Build the final fourteen conveyor branches.','belts',14],
  ['Star tracker','Expand drone search by 22 metres.','droneRange',22],
  ['Corona vanes','Add 18% of base span to every intake.','width',.18],
  ['Sweep beacon','Scan 45 s longer and extend drones by 30 m.','scan',45,'droneRange',30],
  ['Vesper restored','The orbital array gathers the last scattered grains.']
];
export const toolGrade=tools.map((_,i)=>i?milestones.findIndex(m=>m[2]==='tool'&&m[3]===i):0);
export const vehicleGrade=vehicles.map((_,i)=>i?milestones.findIndex(m=>m[2]==='rig'&&m[3]===i):0);
const kit = {cargo:0,width:0,steer:0,belts:1,relay:0,jet:0,regen:0,scan:0,drones:0,droneRange:0,rollers:0,hopper:0,length:0,boost:0,reach:0};
export const equipment=milestones.map(([,,stat,amount,extra,value])=>{
  if (stat in kit) kit[stat]+=amount;
  if (extra in kit) kit[extra]+=value;
  return {...kit};
});
export const regions=['Daybreak','Ember Shelf','Ribbon Sea','Blue Hour','Petal Crater','Night Garden'];
export const landmarks=[
  ['Relay Plain','Dawn Quay','Beryl Rim','First Steps','Delta Field','Dew Catch','Star Rails','East Pier','Sundial','Kiln Lake','Pale Canyon','Driftglass'],
  ['Red Steps','Furnace','Saffron Bend','Copper Arch','Sparks','Fire Well','Heat Haze','Lava Shelf','South Bend','Brass Gate','Ash Pit','Kindling'],
  ['Ripples','Opal Bank','Salt Flats','The Divide','Foam Pool','Sail Reef','Dry Dock','Moonwake','Rain Chain','Swell','The Sound','Tidal Lock'],
  ['Lapis Mesa','Quiet Pool','Blue Vault','Waterline','Indigo Row','Dusk Point','Cold Steps','Sapphire','The Drop','Wind Chill','Halo Lake','Sky Needle'],
  ['Bud Field','Orchid Bay','Rose Bowl','Pollen Drift','Sunflower','Lotus Lake','Jade Ring','Stem Gate','Sweet Pea','Magnolia','Thistle','Wild Iris'],
  ['Long Shadow','Northstar','Briar Gate','Nightfall','Eclipse','Star Moss','Noon Shade','Quiet Rest','The Lantern','Lullaby','Last Light','The Nursery']
];
