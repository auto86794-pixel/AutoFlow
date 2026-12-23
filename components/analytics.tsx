"use client";
import {useState,useMemo,type ReactNode} from "react";
import {BarChart3,CalendarDays,CarFront,Clock,Wallet,TrendingUp,ArrowUpRight,AlertCircle} from "lucide-react";
import {getAnalytics,type Period} from "@/lib/analytics";
import {cost,ft,margin,today,type Data,type Vehicle} from "@/lib/model";
const num=(n:number)=>new Intl.NumberFormat("hu-HU",{maximumFractionDigits:1}).format(n);
const dayLabel=(n:number|null)=>n===null?"—":num(n)+" nap";
function Section({title,sub,children}:{title:string;sub?:string;children:ReactNode}){return <section className="panel analytics-panel"><div className="panel-head"><div><h2>{title}</h2>{sub&&<p className="analytics-sub">{sub}</p>}</div></div>{children}</section>}
function Summary({label,value,detail,icon:Icon,dark=false}:{label:string;value:string;detail:string;icon:typeof Wallet;dark?:boolean}){return <div className={"metric "+(dark?"metric-dark":"")}><div className="metric-top"><span>{label}</span><Icon size={20}/></div><strong>{value}</strong><small>{detail}</small></div>}
function NoData({children}:{children:ReactNode}){return <div className="empty analytics-empty"><BarChart3 size={25}/><p>{children}</p></div>}
export function Analytics({data,edit}:{data:Data;edit:(v:Vehicle)=>void}){
 const [period,setPeriod]=useState<Period>(6);
 const [metric,setMetric]=useState<"count"|"revenue"|"profit">("count");
 const now=today();
 const a=useMemo(()=>getAnalytics(data,period,now),[data,period,now]);
 const vals=a.months.map(m=>m[metric]),pos=Math.max(0,...vals),neg=Math.max(0,...vals.map(v=>-v)),scale=pos+neg||1;
 const topRatio=neg?pos/scale:1, bottomRatio=neg/scale;
 const format=(v:number)=>metric==="count"?num(v)+" db":ft(v);
 const chartFormat=(v:number)=>metric==="count"?num(v):Math.abs(v)>=1000000?num(v/1000000)+" M":Math.abs(v)>=1000?num(v/1000)+" e":num(v);
 const maxBrand=Math.max(1,...a.brands.map(b=>b.days)),maxBucket=Math.max(1,...a.buckets.map(b=>b.count),a.activeMissingDays),maxClient=Math.max(1,...a.clients.map(c=>c.count));
 return <>
 <div className="analytics-intro"><div><div className="analytics-kicker"><BarChart3 size={17}/> Vezetői elemzések</div><h2>Számokban az autókereskedés</h2><p>Értékesítési teljesítmény, készletben álló tőke és forgási idő – a rögzített adatokból.</p></div><div className="analytics-period"><label htmlFor="analytics-period"><CalendarDays size={16}/> Értékesítési időszak</label><select id="analytics-period" value={period} onChange={e=>setPeriod(Number(e.target.value) as Period)}>{[3,6,12].map(n=><option key={n} value={n}>Utolsó {n} hónap</option>)}</select><small>{a.from} – {a.asOf} (a tárgyhónap eddig)</small></div></div>
 <div className="metrics"><Summary label="Eladott autók" value={a.soldCount+" db"} detail="A kiválasztott időszakban" icon={CarFront} dark/><Summary label="Eladási árbevétel" value={ft(a.revenue)} detail="Rögzített tényleges eladási árak összege" icon={Wallet}/><Summary label="Realizált közvetlen árrés" value={ft(a.profit)} detail="Adók, rezsi és finanszírozás előtt" icon={TrendingUp}/><Summary label="Átlagos értékesítési idő" value={dayLabel(a.avgDays)} detail={a.soldMissingDays? a.soldMissingDays+" eladás hiányos / hibás dátummal": "Beérkezéstől az eladásig"} icon={Clock}/></div>
 <Section title="Havi értékesítési teljesítmény" sub="Az eladási dátum alapján, a kiválasztott időszakban.">
 <div className="analytics-tabs" aria-label="Grafikon mutató">{([["count","Eladások (db)"],["revenue","Árbevétel (Ft)"],["profit","Közvetlen árrés (Ft)"]] as const).map(([m,l])=><button key={m} aria-pressed={metric===m} onClick={()=>setMetric(m)} className={metric===m?"selected":""}>{l}</button>)}</div>
 {a.soldCount===0?<NoData>Nincs eladás ebben az időszakban. Az Eladva státusz és az eladási dátum megadásával jelenik meg az adat.</NoData>:<div className="chart-scroll"><div className="monthly-chart" style={{gridTemplateColumns:"repeat("+period+", minmax(70px,1fr))"}} role="group" aria-label="Havi értékesítési grafikon">
 {a.months.map((m,i)=>{const v=m[metric];return <div className="month-col" key={m.key} title={m.key+": "+format(v)} aria-label={m.key+": "+format(v)}><div className="month-value" title={format(v)}>{chartFormat(v)}</div><div className="month-plot"><div className="month-positive" style={{height:topRatio*100+"%"}}><div className={"month-bar "+(i===a.months.length-1?"current":"")} style={{height:pos&&v>0?v/pos*100+"%":"0%"}}/></div>{neg>0&&<div className="month-negative" style={{height:bottomRatio*100+"%"}}><div className="month-bar loss" style={{height:v<0?-v/neg*100+"%":"0%"}}/></div>}</div><div className="month-label">{m.label}</div></div>})}
 </div></div>}
 <div className="table-scroll"><table><thead><tr><th>Hónap</th><th>Eladva</th><th>Árbevétel</th><th>Bekerülés</th><th>Közvetlen árrés</th></tr></thead><tbody>{a.months.map(m=><tr key={m.key}><td>{m.key}</td><td>{m.count} db</td><td>{ft(m.revenue)}</td><td>{ft(m.cost)}</td><td className={m.profit<0?"negative":m.profit>0?"positive":""}>{ft(m.profit)}</td></tr>)}</tbody></table></div>
 </Section>
 <div className="dashboard-grid"><Section title="Átlagos értékesítési idő márkánként" sub="Csak a kiválasztott időszakban eladott, érvényes beérkezési és eladási dátummal rendelkező autók.">
 {a.brands.length?<div className="bars analytics-bars">{a.brands.map(b=><div key={b.brand}><div className="bar-label"><span>{b.brand} <small>({b.count} db)</small></span><b>{dayLabel(b.days)}</b></div><div className="bar-bg"><div style={{width:b.days/maxBrand*100+"%"}} className={b.days>=60?"amber":""}/></div></div>)}</div>:<NoData>Még nincs számítható forgási idő. Rögzítsd a beérkezés és az eladás dátumát.</NoData>}
 {a.soldMissingDays>0&&<p className="analytics-note"><AlertCircle size={15}/> {a.soldMissingDays} eladott jármű dátumhiba miatt kimaradt az időmutatóból.</p>}
 </Section><Section title="Aktív készlet kor szerinti bontása" sub="Mai állapot – az értékesítési időszaktól függetlenül.">
 <div className="analytics-capital"><div><span>Aktív készlet</span><strong>{a.activeCount} db</strong></div><div><span>Teljes bekerülési érték</span><strong>{ft(a.activeCapital)}</strong></div></div>
 <div className="bars analytics-bars">{[...a.buckets,...(a.activeMissingDays?[{label:"Ismeretlen dátum",count:a.activeMissingDays,capital:a.activeUnknownCapital,min:-1}]:[])].map(b=><div key={b.label}><div className="bar-label"><span>{b.label}</span><b>{b.count} db · {ft(b.capital)}</b></div><div className="bar-bg"><div className={b.min>=60?"amber":""} style={{width:b.count/maxBucket*100+"%"}}/></div></div>)}</div>
 </Section></div>
 <Section title="Legalább 60 napja készleten" sub="Aktív járművek, a legrégebbivel kezdve. A táblázatból az adatlap közvetlenül megnyitható.">
 {a.oldest.length?<div className="table-scroll"><table><thead><tr><th>Autó</th><th>Státusz</th><th>Készletkor</th><th>Bekerülés</th><th>Várható árrés</th><th>Adatlap</th></tr></thead><tbody>{a.oldest.map(({v,days})=><tr key={v.id}><td><button className="vehicle-name" onClick={()=>edit(v)}><b>{v.brand} {v.model}</b></button></td><td>{v.status}</td><td><span className={"pill "+(days>=90?"red":"gold")}>{days} nap</span></td><td>{ft(cost(v))}</td><td className={margin(v)<0?"negative":"positive"}>{ft(margin(v))}</td><td><button className="link" onClick={()=>edit(v)}>Megnyitás <ArrowUpRight size={14}/></button></td></tr>)}</tbody></table></div>:<NoData>Nincs 60 napos vagy régebbi aktív készletautó az ismert dátumok alapján.</NoData>}
 </Section>
 <Section title="Ügyfélfolyamat – aktuális állapot" sub="A jelenlegi CRM-státuszok darabszámai; nem történeti konverziós arány.">
 <div className="bars analytics-bars">{a.clients.map(c=><div key={c.stage}><div className="bar-label"><span>{c.stage}</span><b>{c.count} fő</b></div><div className="bar-bg"><div className={c.stage==="Foglaló"?"amber":""} style={{width:c.count/maxClient*100+"%"}}/></div></div>)}</div>
 </Section>
 <p className="analytics-note">Az elemzések a jelenlegi adatállományból számolnak. Korábbi autó törlése vagy adatainak módosítása a történeti kimutatást is megváltoztatja. Az árrés nem adózott nyereség.</p>
 </>;
}
