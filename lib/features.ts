import {type Vehicle,type Inspection,cost,ft,margin,today} from "./model.ts";
export function adText(v:Vehicle,style:"hirdetés"|"facebook"|"rövid"){
 const title=v.brand+" "+v.model+" – "+v.year;
 const facts=[v.km.toLocaleString("hu-HU")+" km",v.fuel,v.gearbox,v.engine,v.power?String(v.power)+" kW":"",v.body,v.color].filter(Boolean).join(" · ");
 const lines=[title,facts,"Irányár: "+ft(v.ask)];
 if(v.technicalUntil)lines.push("Műszaki vizsga érvényessége: "+v.technicalUntil);
 if(v.history!=="Ismeretlen")lines.push("Szervizelőélet: "+v.history.toLowerCase());
 if(style!=="rövid"&&v.equipment.length)lines.push("Felszereltség: "+v.equipment.join(", "));
 if(v.publicNotes.trim())lines.push(v.publicNotes.trim());
 lines.push(style==="facebook"?"Érdeklődj üzenetben a részletekről és a megtekintésről!":"További információ és megtekintés egyeztetett időpontban.");
 return lines.join(style==="rövid"?"\n":"\n\n");
}
export function assess(v:Vehicle,inspection:Inspection|undefined,target:number,comparables:number[]){
 const p=margin(v),c=cost(v);
 const missing=inspection?inspection.items.filter(x=>x.grade==="Nem ellenőrzött").length:12;
 const repair=inspection?.items.filter(x=>x.grade==="Javítandó").length||0;
 const watch=inspection?.items.filter(x=>x.grade==="Figyelendő").length||0;
 const reserve=inspection?.items.reduce((a,x)=>a+x.cost,0)||0;
 const warnings:string[]=[];
 if(!v.vin)warnings.push("Alvázszám hiányzik – előélet ellenőrizendő.");
 if(v.history!=="Dokumentált")warnings.push("Szervizelőélet nem teljesen dokumentált.");
 if(!v.technicalUntil||v.technicalUntil<today())warnings.push("A műszaki vizsga érvényessége nincs igazolva vagy lejárt.");
 if(missing)warnings.push(missing+" állapotfelmérési pont még nincs ellenőrizve.");
 if(repair)warnings.push(repair+" javítandó állapotfelmérési pont.");
 if(watch)warnings.push(watch+" figyelendő állapotfelmérési pont.");
 if(!v.buy||!v.ask)warnings.push("A beszerzési és tervezett eladási ár megadása szükséges.");
 const sorted=comparables.filter(x=>x>0).sort((a,b)=>a-b);
 const median=sorted.length?(sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.ceil((sorted.length-1)/2)])/2:null;
 if(median!==null&&v.ask>median)warnings.push("A tervezett eladási ár magasabb a megadott összehasonlítók mediánjánál.");
 const verdict=!v.buy||!v.ask?"Hiányos pénzügyi adatok":p<target?"Célárrés alatt":missing||repair||watch||warnings.length?"További ellenőrzés szükséges":"Célárrés elérhető a megadott adatok szerint";
 return {p,c,missing,repair,watch,reserve,median,warnings,verdict,maxBuy:Math.max(0,v.ask-(c-v.buy)-target)};
}
