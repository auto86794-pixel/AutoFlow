import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
export type Workspace={code:string;name:string;databaseUrl:string;credential:string;owner:boolean};
export const ownerCode="sajat";
export const workspaceCode=/^[a-z0-9][a-z0-9-]{0,47}$/;
const hashPattern=/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/;
export function safeEqual(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function hashPassword(password:string,salt=randomBytes(16).toString("hex")){return "scrypt:"+salt+":"+scryptSync(password,salt,64).toString("hex")}
export function passwordMatches(password:string,encoded:string){if(!hashPattern.test(encoded))return false;return safeEqual(hashPassword(password,encoded.split(":")[1]),encoded)}
export function databaseIdentity(value:string){const u=new URL(value);if(!["postgres:","postgresql:"].includes(u.protocol)||!u.hostname||!u.username||!u.password||!u.pathname.slice(1)||u.hash)throw Error("Invalid database URL");return u.hostname.toLowerCase().replace(/-pooler\./,".")+":"+ (u.port||"5432") +"/"+decodeURIComponent(u.pathname.slice(1))}
const messages={
 json:"A DEALER_WORKSPACES értéke nem érvényes JSON tömb.",
 fields:"A DEALER_WORKSPACES egyik elemének kódja, neve vagy jelszólenyomata hibás.",
 duplicate:"Két munkaterület ugyanarra az adatbázisra mutat. Ellenőrizd az eredeti és a Pilot Neon projektet.",
 url:"Az egyik pilot kapcsolati URL hibás. A postgresql:// kezdetű nyers URL szükséges, psql parancs nélkül.",
 pilot:"A PILOT_DATABASE_URL és a PILOT_PASSWORD változót együtt kell megadni. A jelszó legalább 24 karakteres legyen.",
 mixed:"Egyszerű pilot mód esetén a DEALER_WORKSPACES értéke [] legyen.",
 unknown:"A pilot konfigurációja érvénytelen."
} as const;
type ConfigIssue=keyof typeof messages;
class ConfigError extends Error{issue:ConfigIssue;constructor(issue:ConfigIssue){super(messages[issue]);this.issue=issue}}
export function ownerWorkspace(env:NodeJS.ProcessEnv):Workspace{
 return {code:ownerCode,name:"Saját kereskedés",databaseUrl:env.DATABASE_URL||"",credential:env.ADMIN_PASSWORD||"",owner:true}
}
export function workspaces(env:NodeJS.ProcessEnv):Workspace[]{
 const owner=ownerWorkspace(env);
 const raw=env.DEALER_WORKSPACES?.trim();
 let list:unknown=[];
 if(raw){try{list=JSON.parse(raw)}catch{throw new ConfigError("json")}}
 if(!Array.isArray(list)||list.length>30)throw new ConfigError("json");
 const ids=new Set([databaseIdentity(owner.databaseUrl)]), codes=new Set([ownerCode]);
 const out=[owner];
 const pilotURL=env.PILOT_DATABASE_URL?.trim(), pilotPassword=env.PILOT_PASSWORD;
 if(pilotURL||pilotPassword){
  if(list.length)throw new ConfigError("mixed");
  if(!pilotURL||!pilotPassword||pilotPassword.length<24||pilotPassword.length>512)throw new ConfigError("pilot");
  let id:string;try{id=databaseIdentity(pilotURL)}catch{throw new ConfigError("url")}
  if(ids.has(id))throw new ConfigError("duplicate");
  // A strong, server-only environment credential, like ADMIN_PASSWORD.
  out.push({code:"pilot-auto",name:"Pilot Autó Kft.",databaseUrl:pilotURL,credential:pilotPassword,owner:false});
  return out;
 }
 for(const item of list){
  if(!item||typeof item!=="object"||typeof item.code!=="string"||!workspaceCode.test(item.code)||codes.has(item.code)||typeof item.name!=="string"||!item.name.trim()||item.name.length>100||typeof item.databaseUrl!=="string"||typeof item.passwordHash!=="string"||!hashPattern.test(item.passwordHash))throw new ConfigError("fields");
  let dbId:string;try{dbId=databaseIdentity(item.databaseUrl)}catch{throw new ConfigError("url")}
  if(ids.has(dbId))throw new ConfigError("duplicate");
  ids.add(dbId);codes.add(item.code);out.push({code:item.code,name:item.name.trim(),databaseUrl:item.databaseUrl,credential:item.passwordHash,owner:false});
 }
 return out;
}
// A malformed optional pilot config must never block the original dealership.
// No pilot credentials are usable until all optional settings are valid.
export function resolveWorkspaceConfig(env:NodeJS.ProcessEnv):{list:Workspace[];warning:string|null}{
 try{return {list:workspaces(env),warning:null}}catch(e){
  return {list:[ownerWorkspace(env)],warning:e instanceof ConfigError?messages[e.issue]:messages.unknown}
 }
}
export function workspacePasswordMatches(w:Workspace,password:string){
 return !w.owner&&hashPattern.test(w.credential)?passwordMatches(password,w.credential):safeEqual(password,w.credential);
}
// Bind session to current credentials and DB selection: changing either invalidates old cookies.
export function fingerprint(w:Workspace){return createHash("sha256").update(JSON.stringify([w.code,w.databaseUrl,w.credential])).digest("hex")}
export function issueSession(w:Workspace,secret:string,now=Date.now()){const body=[w.code,String(now+8*3600000),fingerprint(w)].join(".");return body+"."+createHmac("sha256",secret).update(body).digest("base64url")}
export function readSession(raw:string,secret:string,list:Workspace[],now=Date.now()){
 const parts=raw.split(".");if(parts.length!==4)return null;const [code,exp,fp,sig]=parts;
 if(!workspaceCode.test(code)||!/^\d{13}$/.test(exp)||Number(exp)<=now||Number(exp)>now+8*3600000)return null;
 const w=list.find(x=>x.code===code);if(!w||!safeEqual(fp,fingerprint(w)))return null;
 const expected=createHmac("sha256",secret).update(parts.slice(0,3).join(".")).digest("base64url");
 return safeEqual(sig,expected)?w:null;
}
export function boundWorkspace(session:Workspace|null,requested:string|null){return session&&requested===session.code?session:null}
