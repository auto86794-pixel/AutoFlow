"use client";
import {workspaceFetch,workspaceURL} from "@/lib/workspace-client";
import {useEffect,useState,type FormEvent,type ReactNode} from "react";
import {createPortal} from "react-dom";
import {CalendarDays,ChevronLeft,ChevronRight,ClipboardList,FileText,Handshake,CarFront,Plus,Printer,Download,Pencil,Trash2,X,RefreshCw} from "lucide-react";
import {type Data,ft,today} from "@/lib/model";
import {type SalesRecord,type SalesKind,salesSchema,salesKinds,salesStatuses,salesStorageKey,initialSales,selectSalesClient,selectSalesVehicle,remaining,offerNumber,isOpen,calendarEntries,monthGrid,moveMonth} from "@/lib/sales";
type Tab=SalesKind|"Naptár";
const tabs:Tab[]=["Ajánlat","Próbaút","Foglaló","Naptár"];
const icons={Ajánlat:FileText,Próbaút:CarFront,Foglaló:Handshake,Naptár:CalendarDays};
const title={Ajánlat:"Ajánlatok",Próbaút:"Próbaút-nyilvántartás",Foglaló:"Foglalónyilvántartás",Naptár:"Értékesítési naptár"};
function Field({label,children}:{label:string;children:ReactNode}){return <label className="field">{label}{children}</label>}
function Form({initial,data,save,close,busy,error}:{initial:SalesRecord;data:Data;save:(r:SalesRecord)=>void;close:()=>void;busy:boolean;error:string}){
 const [r,setR]=useState(initial);
 const set=<K extends keyof SalesRecord>(k:K,v:SalesRecord[K])=>setR(o=>({...o,[k]:v}));
 const changeClient=(id:string)=>setR(o=>{const c=data.clients.find(c=>c.id===id);const next=selectSalesClient(o,c);return !o.vehicleId&&c?.vehicleId?selectSalesVehicle(next,data.vehicles.find(v=>v.id===c.vehicleId)):next});
 const onSubmit=(e:FormEvent)=>{e.preventDefault();save(r)};
 const money=(v:string)=>Math.max(0,Math.round(Number(v)||0));
 return <div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-label={r.kind+" adatlap"}><div className="modal-head"><h2>{r.kind} adatlap</h2><button className="icon-button" disabled={busy} onClick={close} aria-label="Bezárás"><X size={22}/></button></div>{error&&<div className="error" role="alert">{error}</div>}
 <form className="form" onSubmit={onSubmit}><div className="form-grid">
 <Field label="Ügyfél *"><select required value={r.clientId} onChange={e=>changeClient(e.target.value)}><option value="">Válassz ügyfelet</option>{data.clients.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></Field>
 <Field label="Jármű *"><select required value={r.vehicleId} onChange={e=>setR(o=>selectSalesVehicle(o,data.vehicles.find(v=>v.id===e.target.value)))}><option value="">Válassz járművet</option>{data.vehicles.map(v=><option value={v.id} key={v.id}>{v.brand} {v.model} · {v.status}</option>)}</select></Field>
 <Field label="Státusz"><select value={r.status} onChange={e=>set("status",e.target.value)}>{salesStatuses[r.kind].map(s=><option key={s}>{s}</option>)}</select></Field>
 <Field label={r.kind==="Próbaút"?"Próbaút napja *":"Rögzítés dátuma *"}><input type="date" required value={r.date} onChange={e=>set("date",e.target.value)}/></Field>
 {r.kind==="Próbaút"?<Field label="Időpont *"><input type="time" required value={r.time} onChange={e=>set("time",e.target.value)}/></Field>:<>
 <Field label={r.kind==="Ajánlat"?"Érvényességi határidő *":"Határidő *"}><input type="date" required min={r.date} value={r.deadline} onChange={e=>set("deadline",e.target.value)}/></Field>
 <Field label={r.kind==="Ajánlat"?"Ajánlati ár (Ft) *":"Megállapodás szerinti ár (Ft) *"}><input type="number" min={1} max={1e9} step={1} required value={r.price} onChange={e=>set("price",money(e.target.value))}/></Field></>}
 {r.kind==="Foglaló"&&<Field label="Nyilvántartott összeg (Ft) *"><input required type="number" min={1} max={r.price} step={1} value={r.amount} onChange={e=>set("amount",money(e.target.value))}/></Field>}
 {r.kind==="Ajánlat"&&<><Field label="Kereskedés neve *"><input required maxLength={200} value={r.seller} onChange={e=>set("seller",e.target.value)}/></Field><Field label="Kereskedés elérhetősége"><input maxLength={200} value={r.sellerContact} onChange={e=>set("sellerContact",e.target.value)}/></Field></>}
 </div>
 {r.kind==="Foglaló"&&<div className="summary"><p>Megállapodás szerinti ár <strong>{ft(r.price)}</strong></p><p>Nyilvántartott összeg <strong>{ft(r.amount)}</strong></p><p>Számított fennmaradó vételár <strong>{ft(remaining(r))}</strong></p><small>Belső nyilvántartás; nem fizetési bizonylat vagy szerződés. A tényleges pénzmozgást külön kell igazolni. Tervezett vagy visszaadott összeg nem minősül beérkezett fizetésnek.</small></div>}
 {r.kind==="Ajánlat"&&<Field label="Ügyfélnek szóló feltételek (a PDF-re kerül)"><textarea value={r.terms} maxLength={1200} rows={4} onChange={e=>set("terms",e.target.value)}/></Field>}
 <Field label="Belső megjegyzés (nem kerül a PDF-re)"><textarea value={r.notes} maxLength={3000} rows={3} onChange={e=>set("notes",e.target.value)}/></Field>
 <p className="muted text-xs">A rögzítés nem módosítja automatikusan a jármű vagy ügyfél státuszát.</p>
 <div className="form-actions"><button type="button" className="secondary" disabled={busy} onClick={close}>Mégse</button><button className="primary" disabled={busy}>{busy?"Mentés…":"Mentés"}</button></div></form></section></div>
}
function OfferPrint({r,close}:{r:SalesRecord;close:()=>void}){
 return createPortal(<div className="offer-print-overlay"><div className="offer-print-controls"><button className="secondary" onClick={close}><ChevronLeft size={17}/> Vissza</button><button className="primary" onClick={()=>window.print()}><Printer size={17}/> Nyomtatás / Mentés PDF-ként</button></div><article className="offer-sheet">
 <header><span className="offer-brand"><CarFront size={28}/> {r.seller}</span><p>{r.sellerContact}</p></header>
 <div className="offer-heading"><h1>Gépjármű-ajánlat</h1><p>{offerNumber(r)}</p></div>
 <div className="offer-info"><div><small>Címzett</small><strong>{r.clientName}</strong></div><div><small>Kiállítás dátuma</small><strong>{r.date}</strong></div><div><small>Érvényes</small><strong>{r.deadline}</strong></div></div>
 <section className="offer-car"><small>Jármű</small><h2>{r.vehicleName}</h2>{r.vin&&<p>Alvázszám: {r.vin}</p>}</section>
 <div className="offer-price"><span>Ajánlati ár</span><strong>{ft(r.price)}</strong></div>
 {r.terms&&<section className="offer-terms"><h2>Feltételek</h2><p>{r.terms}</p></section>}
 <p className="offer-foot">Tájékoztató ajánlat, a végleges feltételek külön megállapodásban rögzíthetők. Nem adásvételi szerződés vagy fizetési bizonylat.</p>
 </article></div>,document.body)
}
function Calendar({records,data,edit,goClients}:{records:SalesRecord[];data:Data;edit:(r:SalesRecord)=>void;goClients:()=>void}){
 const [month,setMonth]=useState(today().slice(0,7)),[selected,setSelected]=useState(today());
 const entries=calendarEntries(records,data.clients),days=monthGrid(month),selectedEntries=entries.filter(e=>e.date===selected),overdue=entries.filter(e=>e.date<today());
 const setView=(m:string)=>{setMonth(m);setSelected(m===today().slice(0,7)?today():m+"-01")};
 const label=new Intl.DateTimeFormat("hu-HU",{year:"numeric",month:"long",timeZone:"UTC"}).format(new Date(month+"-01"));
 return <div className="stack"><section className="panel"><div className="calendar-head"><div><h2>{label}</h2><p className="muted text-xs">Nyitott ajánlatok, próbaút, foglalók és CRM-utánkövetés</p></div><div className="calendar-controls"><button className="icon-button" aria-label="Előző hónap" onClick={()=>setView(moveMonth(month,-1))}><ChevronLeft/></button><button className="secondary" onClick={()=>setView(today().slice(0,7))}>Ma</button><button className="icon-button" aria-label="Következő hónap" onClick={()=>setView(moveMonth(month,1))}><ChevronRight/></button></div></div>
 <div className="sales-calendar">{["H","K","Sze","Cs","P","Szo","V"].map(d=><div className="cal-weekday" key={d}>{d}</div>)}{days.map(day=>{const events=entries.filter(e=>e.date===day);return <button key={day} aria-label={day+": "+events.length+" esemény"} aria-pressed={selected===day} className={"cal-day "+(day.startsWith(month)?"":"outside ")+(selected===day?"selected ":"")+(day===today()?"current":"")} onClick={()=>setSelected(day)}><strong>{Number(day.slice(-2))}</strong>{events.length>0&&<span className="cal-count">{events.length} <span>esemény</span></span>}</button>})}</div>
 </section><section className="panel"><div className="panel-head"><h2>{selected} · napi teendők</h2></div>{selectedEntries.length?selectedEntries.map(e=><div className="calendar-event" key={e.kind+e.id}><span className="pill green">{e.time||"Egész nap"}</span><div><b>{e.title}</b><small>{e.detail}</small></div><button className="link" onClick={()=>e.record?edit(e.record):goClients()}>Megnyitás</button></div>):<p className="empty">Nincs nyitott esemény erre a napra.</p>}</section>
 <section className="panel"><div className="panel-head"><h2>Lejárt nyitott teendők ({overdue.length})</h2></div>{overdue.length?overdue.map(e=><div key={e.kind+e.id} className="calendar-event"><span className="pill red">{e.date}</span><div><b>{e.title}</b><small>{e.detail}</small></div><button className="link" onClick={()=>e.record?edit(e.record):goClients()}>Megnyitás</button></div>):<p className="muted">Nincs lejárt nyitott teendő.</p>}</section></div>
}
export function Sales({data,mode,goClients}:{data:Data;mode:"demo"|"cloud";goClients:()=>void}){
 const [tab,setTab]=useState<Tab>("Ajánlat"),[records,setRecords]=useState<SalesRecord[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[edit,setEdit]=useState<SalesRecord|null>(null),[printing,setPrinting]=useState<SalesRecord|null>(null),[busy,setBusy]=useState(false),[filter,setFilter]=useState("Mind"),[notice,setNotice]=useState("");
 async function load(){setLoading(true);setError("");try{if(mode==="demo"){const raw=localStorage.getItem(salesStorageKey);setRecords(raw?JSON.parse(raw).map((r:unknown)=>salesSchema.parse(r)):[]);}else{const res=await workspaceFetch("/api/sales",{cache:"no-store"});const body=await res.json();if(!res.ok)throw Error(body.error);setRecords(body.map((r:unknown)=>salesSchema.parse(r)));}}catch(e){setError((e as Error).message)}finally{setLoading(false)}}
 useEffect(()=>{void load()},[mode]);
 async function mutate(r:SalesRecord,remove=false){setBusy(true);setError("");setNotice("");try{if(!remove){const valid=salesSchema.safeParse(r);if(!valid.success)throw Error(valid.error.issues[0]?.message);r=valid.data;}
 if(mode==="cloud"){const res=await workspaceFetch("/api/sales",{method:remove?"DELETE":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(remove?{id:r.id}:r)});const body=await res.json();if(!res.ok)throw Error(body.error);}
 const next=remove?records.filter(x=>x.id!==r.id):[r,...records.filter(x=>x.id!==r.id)];if(mode==="demo")localStorage.setItem(salesStorageKey,JSON.stringify(next));setRecords(next);setEdit(null);setNotice(remove?"Sikeres törlés.":"Sikeres mentés.");
 }catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 function backup(){const url=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="AutoDealerCRM-ertekesites-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const active=records.filter(isOpen),list=records.filter(r=>r.kind===tab&&(filter==="Mind"||r.status===filter)),received=records.filter(r=>r.kind==="Foglaló"&&r.status==="Átvéve").reduce((sum,r)=>sum+r.amount,0);
 return <><div className="analytics-intro"><div><div className="analytics-kicker"><ClipboardList size={17}/> Értékesítési központ</div><h2>Az érdeklődéstől a megállapodásig</h2><p>Ajánlatok, próbaút-időpontok és pénzügyi nyilvántartás egy helyen.</p></div><button className="gold-button" onClick={backup} disabled={loading||!!error}><Download size={17}/> Értékesítési mentés</button></div>
 <div className="metrics sales-metrics">{[["Nyitott ajánlat",active.filter(r=>r.kind==="Ajánlat").length+" db"],["Tervezett próbaút",active.filter(r=>r.kind==="Próbaút").length+" db"],["Átvett, nem elszámolt összeg",ft(received)],["Nyitott teendők",calendarEntries(records,data.clients).length+" db"]].map(([l,v],i)=><div className={"metric "+(i===0?"metric-dark":"")} key={l}><div className="metric-top">{l}</div><strong>{loading?"—":v}</strong></div>)}</div>
 <div className="sales-tabs">{tabs.map(t=>{const Icon=icons[t];return <button key={t} aria-pressed={tab===t} className={tab===t?"selected":""} onClick={()=>{setTab(t);setFilter("Mind");setNotice("");}}><Icon size={18}/>{title[t]}</button>})}</div>
 {!edit&&error&&<div className="error" role="alert">{error}<button className="secondary" onClick={load}><RefreshCw size={15}/> Újratöltés</button></div>}{notice&&<div className="success" role="status">{notice}</div>}
 {loading?<section className="panel"><p>Értékesítési adatok betöltése…</p></section>:!error||edit?tab==="Naptár"?<Calendar records={records} data={data} edit={setEdit} goClients={goClients}/>:<section className="panel"><div className="panel-head"><h2>{title[tab]}</h2><button className="primary" onClick={()=>setEdit(initialSales(tab as SalesKind))} disabled={!data.clients.length||!data.vehicles.length}><Plus size={17}/> Új {tab.toLowerCase()}</button></div>
 {(!data.clients.length||!data.vehicles.length)&&<p className="analytics-note">Először rögzíts legalább egy ügyfelet és egy járművet a meglévő menüpontokban.</p>}
 <div className="toolbar"><select aria-label="Státusz szűrése" value={filter} onChange={e=>setFilter(e.target.value)}>{["Mind",...salesStatuses[tab]].map(s=><option key={s}>{s}</option>)}</select></div>
 {list.length?<div className="table-scroll"><table><thead><tr><th>Ügyfél / autó</th><th>Státusz</th><th>{tab==="Próbaút"?"Időpont":"Határidő"}</th>{tab!=="Próbaút"&&<th>{tab==="Ajánlat"?"Ajánlati ár":"Összeg"}</th>}{tab==="Foglaló"&&<th>Számított különbözet</th>}<th>Művelet</th></tr></thead><tbody>{list.map(r=><tr key={r.id}><td><button className="vehicle-name" onClick={()=>setEdit(r)}><span><b>{r.clientName}</b><small>{r.vehicleName}</small></span></button></td><td><span className={"pill "+(isOpen(r)?"gold":"gray")}>{r.status}</span></td><td>{tab==="Próbaút"?r.date+" "+r.time:r.deadline}</td>{tab!=="Próbaút"&&<td>{ft(tab==="Ajánlat"?r.price:r.amount)}</td>}{tab==="Foglaló"&&<td>{ft(remaining(r))}</td>}<td><div className="actions">{tab==="Ajánlat"&&<button className="icon-button" aria-label="Ajánlat PDF" title="Ajánlat PDF" onClick={()=>setPrinting(r)}><Printer size={17}/></button>}<button className="icon-button" aria-label="Szerkesztés" onClick={()=>setEdit(r)}><Pencil size={17}/></button><button className="icon-button negative" aria-label="Törlés" disabled={busy} onClick={()=>{if(window.confirm("Biztosan törlöd ezt az értékesítési rekordot?"))void mutate(r,true)}}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div>:<div className="empty"><ClipboardList size={26}/><p>Még nincs ilyen rekord.</p></div>}
 {tab==="Foglaló"&&<p className="analytics-note">A nyilvántartott összeg nem változtatja meg automatikusan a készletárat vagy az árrést. A státusz csak belső nyomonkövetés.</p>}
 </section>:null}
 {edit&&<Form key={edit.id} initial={edit} data={data} save={r=>void mutate(r)} close={()=>{setEdit(null);setError("")}} busy={busy} error={error}/>}
 {printing&&<OfferPrint r={printing} close={()=>setPrinting(null)}/>}
 </>;
}
