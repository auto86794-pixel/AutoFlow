import {cost, margin, stages, type Data, type Vehicle} from "./model.ts";

export type Period=3|6|12;
const dayMs=86400000;
function validDate(value:string):boolean{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const n=Date.parse(value);return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value;
}
export function elapsedDays(start:string,end:string):number|null{
 if(!validDate(start)||!validDate(end)||start>end)return null;
 return (Date.parse(end)-Date.parse(start))/dayMs;
}
const avg=(xs:number[])=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export function getAnalytics(data:Data,period:Period,asOf:string){
 if(!validDate(asOf))throw Error("Érvénytelen elemzési dátum");
 const [year,month]=asOf.split("-").map(Number);
 const months=Array.from({length:period},(_,i)=>{
 const d=new Date(Date.UTC(year,month-period+i,1));
 const key=d.toISOString().slice(0,7);
 return {key,label:new Intl.DateTimeFormat("hu-HU",{month:"short",year:"2-digit",timeZone:"UTC"}).format(d),count:0,revenue:0,profit:0,cost:0};
 });
 const from=months[0].key+"-01";
 const sold=data.vehicles.filter(v=>v.status==="Eladva"&&validDate(v.soldDate)&&v.soldDate>=from&&v.soldDate<=asOf);
 const active=data.vehicles.filter(v=>v.status!=="Eladva");
 for(const v of sold){
 const m=months.find(m=>m.key===v.soldDate.slice(0,7));
 if(m){m.count++;m.revenue+=v.soldPrice;m.profit+=margin(v);m.cost+=cost(v);}
 }
 const soldWithDays=sold.map(v=>({v,days:elapsedDays(v.arrived,v.soldDate)})).filter((x):x is {v:Vehicle;days:number}=>x.days!==null);
 const activeWithDays=active.map(v=>({v,days:elapsedDays(v.arrived,asOf)})).filter((x):x is {v:Vehicle;days:number}=>x.days!==null);
 const brandMap=new Map<string,{brand:string;days:number[]}>();
 for(const {v,days} of soldWithDays){
 const key=v.brand.trim().toLocaleLowerCase("hu-HU");
 const row=brandMap.get(key)||{brand:v.brand.trim(),days:[]};
 row.days.push(days);brandMap.set(key,row);
 }
 const brands=[...brandMap.values()].map(b=>({brand:b.brand,count:b.days.length,days:avg(b.days)!})).sort((a,b)=>a.days-b.days||a.brand.localeCompare(b.brand,"hu"));
 const ranges=[{label:"0–29 nap",min:0,max:29},{label:"30–59 nap",min:30,max:59},{label:"60–89 nap",min:60,max:89},{label:"90+ nap",min:90,max:Infinity}];
 const buckets=ranges.map(r=>{const rows=activeWithDays.filter(x=>x.days>=r.min&&x.days<=r.max);return {...r,count:rows.length,capital:rows.reduce((s,x)=>s+cost(x.v),0)}});
 const unknown=active.length-activeWithDays.length;
 const oldest=activeWithDays.filter(x=>x.days>=60).sort((a,b)=>b.days-a.days||a.v.brand.localeCompare(b.v.brand,"hu"));
 return {from,asOf,months,soldCount:sold.length,revenue:sold.reduce((s,v)=>s+v.soldPrice,0),profit:sold.reduce((s,v)=>s+margin(v),0),avgDays:avg(soldWithDays.map(x=>x.days)),soldMissingDays:sold.length-soldWithDays.length,activeCount:active.length,activeCapital:active.reduce((s,v)=>s+cost(v),0),activeMissingDays:unknown,activeUnknownCapital:active.filter(v=>elapsedDays(v.arrived,asOf)===null).reduce((s,v)=>s+cost(v),0),oldest,buckets,brands,clients:stages.map(stage=>({stage,count:data.clients.filter(c=>c.stage===stage).length}))};
}
