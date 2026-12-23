import {test} from "node:test";
import assert from "node:assert/strict";
import {getAnalytics,elapsedDays} from "../lib/analytics.ts";
import {newVehicle,newClient} from "../lib/model.ts";
const v=(patch={})=>({...newVehicle(),brand:"Toyota",model:"RAV4",buy:1000000,ask:1400000,...patch});
const sold=(patch={})=>v({status:"Eladva",soldPrice:1400000,arrived:"2025-12-01",soldDate:"2026-01-15",...patch});
const data=(vehicles,clients=[])=>({vehicles,clients,inspections:[]});
test("Hónaphatárok, évváltás, jövőbeli eladások kizárása és költségnapló",()=>{
 const a=getAnalytics(data([sold({expenses:[{id:crypto.randomUUID(),date:"2026-01-02",category:"Szerviz",description:"Olaj",amount:100000}]}),sold({soldDate:"2025-11-30"}),sold({soldDate:"2025-10-31"}),sold({soldDate:"2026-01-21"}),v({soldDate:"2026-01-10"})]),3,"2026-01-20");
 assert.deepEqual(a.months.map(m=>m.key),["2025-11","2025-12","2026-01"]);
 assert.deepEqual(a.months.map(m=>m.count),[1,0,1]);assert.equal(a.soldCount,2);assert.equal(a.revenue,2800000);assert.equal(a.profit,700000);assert.equal(a.soldMissingDays,1);assert.equal(a.avgDays,45);
});
test("Aktív készlet korcsoportok határai, hiányos és jövőbeli dátumok",()=>{
 const now="2026-03-31", days=n=>new Date(Date.parse(now)-n*86400000).toISOString().slice(0,10);
 const vehicles=[0,29,30,59,60,89,90].map(n=>v({arrived:days(n)}));
 vehicles.push(v({arrived:""}),v({arrived:"2026-04-01"}),sold());
 const a=getAnalytics(data(vehicles),6,now);
 assert.deepEqual(a.buckets.map(b=>b.count),[2,2,2,1]);assert.equal(a.activeMissingDays,2);assert.equal(a.activeUnknownCapital,2000000);assert.equal(a.activeCapital,9000000);assert.deepEqual(a.oldest.map(x=>x.days),[90,89,60]);
});
test("Márkák kis/nagybetűs összevonása, veszteség és mintaszám",()=>{
 const a=getAnalytics(data([sold(),sold({brand:"toyota",arrived:"2026-01-10",soldPrice:800000}),sold({brand:"Volvo",arrived:"2026-01-15"}),sold({brand:"Honda",arrived:""})]),12,"2026-01-20");
 assert.equal(a.brands.length,2);assert.deepEqual(a.brands.map(b=>[b.brand,b.count,b.days]),[["Volvo",1,0],["Toyota",2,25]]);
 assert.equal(a.profit,1000000);assert.equal(a.soldMissingDays,1);assert.equal(a.avgDays,50/3);
});
test("Üres állapot, érvénytelen dátum, aktuális CRM",()=>{
 const a=getAnalytics(data([],[newClient(),{...newClient(),stage:"Lezárt"}]),3,"2026-02-01");
 assert.equal(a.avgDays,null);assert.equal(a.months.length,3);assert.equal(a.soldCount,0);assert.equal(a.clients.reduce((s,c)=>s+c.count,0),2);
 assert.equal(elapsedDays("2026-02-30","2026-03-01"),null);assert.equal(elapsedDays("2026-01-01","2026-01-01"),0);
});
