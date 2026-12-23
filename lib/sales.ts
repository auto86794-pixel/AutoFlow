import {z} from "zod";
import {today,type Client,type Vehicle} from "./model.ts";
export const salesKinds=["Ajánlat","Próbaút","Foglaló"] as const;
export type SalesKind=typeof salesKinds[number];
export const salesStatuses={
 "Ajánlat":["Tervezet","Átadva","Elfogadva","Elutasítva","Visszavonva"],
 "Próbaút":["Tervezett","Megtörtént","Lemondva"],
 "Foglaló":["Tervezett","Átvéve","Elszámolva","Visszaadva","Lemondva"]
} as const;
const date=z.string().refine(v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v,"Érvénytelen dátum");
const short=z.string().trim().max(200);
const money=z.number().int().min(0).max(1e9);
export const salesSchema=z.object({
 id:z.uuid(),kind:z.enum(salesKinds),status:short,date,deadline:z.union([z.literal(""),date]),time:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/),clientId:z.uuid(),vehicleId:z.uuid(),clientName:short.min(1),vehicleName:short.min(1),vin:z.string().max(17),
 price:money,amount:money,seller:short,sellerContact:short,terms:z.string().max(1200),notes:z.string().max(3000)
}).superRefine((r,ctx)=>{
 const issue=(path:string,message:string)=>ctx.addIssue({code:"custom",path:[path],message});
 if(!(salesStatuses[r.kind] as readonly string[]).includes(r.status))issue("status","Érvénytelen státusz.");
 if(r.kind==="Próbaút"&&!r.time)issue("time","A próbaút időpontja kötelező.");
 if(r.kind!=="Próbaút"&&(!r.deadline||r.deadline<r.date))issue("deadline","A határidő nem lehet korábbi a rögzítés dátumánál.");
 if(r.kind!=="Próbaút"&&r.price<=0)issue("price","Add meg a vételárat.");
 if(r.kind==="Ajánlat"&&!r.seller)issue("seller","Add meg a kereskedés nevét.");
 if(r.kind==="Foglaló"&&(r.amount<=0||r.amount>r.price))issue("amount","Az összeg legyen pozitív, és ne haladja meg a vételárat.");
});
export type SalesRecord=z.infer<typeof salesSchema>;
export const salesStorageKey="autoflow-sales-v1";
export const initialSales=(kind:SalesKind):SalesRecord=>({id:crypto.randomUUID(),kind,status:salesStatuses[kind][0],date:today(),deadline:kind==="Próbaút"?"":today(),time:kind==="Próbaút"?"10:00":"",clientId:"",vehicleId:"",clientName:"",vehicleName:"",vin:"",price:0,amount:0,seller:"",sellerContact:"",terms:"",notes:""});
export const selectSalesClient=(r:SalesRecord,c:Client|undefined):SalesRecord=>({...r,clientId:c?.id||"",clientName:c?.name||""});
export const selectSalesVehicle=(r:SalesRecord,v:Vehicle|undefined):SalesRecord=>({...r,vehicleId:v?.id||"",vehicleName:v?`${v.brand} ${v.model} · ${v.year}`:"",vin:v?.vin||"",price:v?(v.status==="Eladva"?v.soldPrice:v.ask):0});
export const remaining=(r:SalesRecord)=>Math.max(0,r.price-r.amount);
export const offerNumber=(r:SalesRecord)=>"AF-"+r.date.replaceAll("-","")+"-"+r.id.slice(0,8).toUpperCase();
export const isOpen=(r:SalesRecord)=>r.kind==="Ajánlat"?["Tervezet","Átadva"].includes(r.status):r.kind==="Próbaút"?r.status==="Tervezett":["Tervezett","Átvéve"].includes(r.status);
export type CalendarEntry={id:string;date:string;time:string;kind:SalesKind|"Utánkövetés";title:string;detail:string;record?:SalesRecord};
export function calendarEntries(records:SalesRecord[],clients:Client[]):CalendarEntry[]{
 const events:CalendarEntry[]=[];
 for(const r of records.filter(isOpen)){
  const date=r.kind==="Próbaút"?r.date:r.deadline;
  if(date)events.push({id:r.id,date,time:r.kind==="Próbaút"?r.time:"",kind:r.kind,title:r.kind==="Ajánlat"?"Ajánlat lejárata":r.kind==="Foglaló"?"Foglaló határideje":"Próbaút",detail:r.clientName+" · "+r.vehicleName,record:r});
 }
 for(const c of clients.filter(c=>c.followUp&&!["Lezárt","Elveszett"].includes(c.stage)))events.push({id:c.id,date:c.followUp,time:"",kind:"Utánkövetés",title:"Ügyfél utánkövetése",detail:c.name+" · "+c.interest});
 return events.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time)||a.title.localeCompare(b.title,"hu"));
}
export function monthGrid(month:string){
 const [y,m]=month.split("-").map(Number),first=new Date(Date.UTC(y,m-1,1)),shift=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(y,m,0)).getUTCDate();
 return Array.from({length:Math.ceil((shift+days)/7)*7},(_,i)=>new Date(Date.UTC(y,m-1,1-shift+i)).toISOString().slice(0,10));
}
export function moveMonth(month:string,delta:number){const [y,m]=month.split("-").map(Number);return new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7);}
