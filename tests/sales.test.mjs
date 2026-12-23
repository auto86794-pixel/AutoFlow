import {test} from "node:test";
import assert from "node:assert/strict";
import {newVehicle,newClient} from "../lib/model.ts";
import {salesSchema,initialSales,selectSalesClient,selectSalesVehicle,remaining,offerNumber,calendarEntries,monthGrid,moveMonth,isOpen} from "../lib/sales.ts";
const v={...newVehicle(),brand:"Mitsubishi",model:"ASX",ask:2190000,vin:"12345678901234567"};
const c={...newClient(),name:"Minta ügyfél",followUp:"2026-12-27"};
const rec=(kind)=>({...selectSalesVehicle(selectSalesClient(initialSales(kind),c),v),date:"2026-12-23",deadline:"2026-12-30",seller:"Minta Autó"});
test("Ajánlat: snapshot, azonosító, kötelező ár, kereskedés és határidő",()=>{
 const r=rec("Ajánlat");assert.equal(salesSchema.safeParse(r).success,true);assert.equal(r.clientName,c.name);assert.equal(r.price,2190000);assert.ok(offerNumber(r).startsWith("AF-20261223-"));
 for(const p of [{seller:""},{price:0},{deadline:"2026-12-22"},{status:"Átvéve"},{clientId:""}])assert.equal(salesSchema.safeParse({...r,...p}).success,false);
});
test("Próbaút: kötelező, érvényes dátum és időpont",()=>{
 const r={...rec("Próbaút"),deadline:"",time:"13:30"};assert.equal(salesSchema.safeParse(r).success,true);
 for(const p of [{time:""},{time:"24:01"},{date:"2026-02-30"}])assert.equal(salesSchema.safeParse({...r,...p}).success,false);
});
test("Foglaló: pozitív és legfeljebb az ár, számított fennmaradó összeg",()=>{
 const r={...rec("Foglaló"),amount:200000,status:"Átvéve"};assert.equal(salesSchema.safeParse(r).success,true);assert.equal(remaining(r),1990000);assert.ok(isOpen(r));
 for(const amount of [0,-1,r.price+1])assert.equal(salesSchema.safeParse({...r,amount}).success,false);
 assert.equal(isOpen({...r,status:"Visszaadva"}),false);
});
test("Naptár a nyitott eseményeket és aktív CRM utánkövetést dátum szerint egyesíti",()=>{
 const rows=[rec("Ajánlat"),{...rec("Próbaút"),date:"2026-12-24",time:"10:30"},{...rec("Foglaló"),amount:200000,status:"Átvéve"},{...rec("Ajánlat"),status:"Elutasítva"}];
 const e=calendarEntries(rows,[c,{...c,id:crypto.randomUUID(),stage:"Lezárt"}]);
 assert.equal(e.length,4);assert.deepEqual(e.map(x=>x.date),["2026-12-24","2026-12-27","2026-12-30","2026-12-30"]);assert.equal(e[0].time,"10:30");
});
test("Hétfői kezdés, szökőév és évváltás",()=>{
 const days=monthGrid("2024-02");assert.equal(days[0],"2024-01-29");assert.ok(days.includes("2024-02-29"));assert.equal(days.length%7,0);assert.equal(moveMonth("2026-12",1),"2027-01");assert.equal(moveMonth("2026-01",-1),"2025-12");
});
