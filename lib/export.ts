import ExcelJS from "exceljs";
import {type Data,cost,margin,expenseTotal,today} from "./model";
export async function exportXlsx(data:Data){
 const workbook=new ExcelJS.Workbook();workbook.creator="AutoDealerCRM";const inventory=workbook.addWorksheet("Készlet"),finance=workbook.addWorksheet("Pénzügyi összesítés"),log=workbook.addWorksheet("Költségnapló");
 inventory.addRow(["Márka","Modell","Évjárat","Km","Üzemanyag","Váltó","Státusz","Beszerzési ár (Ft)","Alapráfordítás (Ft)","Napló (Ft)","Bekerülés (Ft)","Eladási ár (Ft)","Árrés (Ft)","Beérkezés","Eladás dátuma"]);
 for(const v of data.vehicles)inventory.addRow([v.brand,v.model,v.year,v.km,v.fuel,v.gearbox,v.status,v.buy,cost(v)-v.buy-expenseTotal(v),expenseTotal(v),cost(v),v.status==="Eladva"?v.soldPrice:v.ask,margin(v),v.arrived,v.soldDate]);
 finance.addRow(["Státusz","Járművek","Teljes bekerülés (Ft)","Eladási / tervezett ár (Ft)","Közvetlen árrés (Ft)"]);for(const [label,vehicles] of [["Aktív készlet",data.vehicles.filter(v=>v.status!=="Eladva")],["Értékesítve",data.vehicles.filter(v=>v.status==="Eladva")]] as const)finance.addRow([label,vehicles.length,vehicles.reduce((s,v)=>s+cost(v),0),vehicles.reduce((s,v)=>s+(v.status==="Eladva"?v.soldPrice:v.ask),0),vehicles.reduce((s,v)=>s+margin(v),0)]);
 finance.addRow(["Árrés: adók és általános működési költségek nélkül."]);
 log.addRow(["Jármű","Dátum","Kategória","Tétel","Összeg (Ft)"]);for(const v of data.vehicles)for(const e of v.expenses)log.addRow([v.brand+" "+v.model,e.date,e.category,e.description,e.amount]);
 for(const ws of [inventory,finance,log]){ws.views=[{state:"frozen",ySplit:1}];ws.getRow(1).font={bold:true,color:{argb:"FFFFFFFF"}};ws.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF204A3D"}};ws.getRow(1).height=24;ws.columns.forEach(c=>{c.width=23;c.alignment={vertical:"middle",wrapText:true}})}
 for(const n of [8,9,10,11,12,13])inventory.getColumn(n).numFmt='#,##0 "Ft"';for(const n of [3,4,5])finance.getColumn(n).numFmt='#,##0 "Ft"';log.getColumn(5).numFmt='#,##0 "Ft"';
 const buffer=await workbook.xlsx.writeBuffer();const blob=new Blob([new Uint8Array(buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="AutoDealerCRM-"+today()+".xlsx";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
