import {newVehicle,newClient,newInspection,today,type Data,type Vehicle} from "./model";
export function demoData():Data{
 const days=(n:number)=>new Date(Date.parse(today())-n*86400000).toISOString().slice(0,10);
 const examples:Partial<Vehicle>[]=[
 {brand:"Mitsubishi",model:"ASX 1.6 MIVEC",year:2011,km:125000,buy:1650000,service:60000,admin:40000,ask:2190000,arrived:days(12)},
 {brand:"Mercedes-Benz",model:"C 200 Kompressor",year:2007,km:242000,gearbox:"Automata",buy:1850000,service:110000,ask:2490000,arrived:days(28),status:"Foglalva"},
 {brand:"Volvo",model:"V50 D2 Business",year:2012,km:264000,fuel:"Dízel",buy:1320000,service:190000,ask:1890000,arrived:days(65),status:"Felkészítés"},
 {brand:"Subaru",model:"Forester 2.0",year:2008,km:177000,gearbox:"Automata",buy:1850000,service:120000,ask:2690000,arrived:days(21)},
 {brand:"Honda",model:"CR-V 2.0",year:2010,km:189000,gearbox:"Automata",buy:2200000,service:95000,ask:2990000,soldPrice:2890000,soldDate:days(1),arrived:days(36),status:"Eladva"}];
 const vehicles=examples.map(v=>({...newVehicle(),...v,transport:25000,ads:15000}));
 const clients=[{...newClient(),name:"Minta ügyfél A",vehicleId:vehicles[0].id,interest:"Benzines SUV",budget:2500000,stage:"Próbaút" as const},{...newClient(),name:"Minta ügyfél B",vehicleId:vehicles[1].id,interest:"Automata",budget:3000000,stage:"Foglaló" as const},{...newClient(),name:"Minta ügyfél C",interest:"Családi autó",budget:2800000}];
 const inspection=newInspection(vehicles[0].id);inspection.items[0].grade="Rendben";inspection.items[1].grade="Rendben";inspection.items[2].grade="Figyelendő";inspection.items[2].notes="Olajcsere tervezve";inspection.items[2].cost=45000;
 return {vehicles,clients,inspections:[inspection]};
}
