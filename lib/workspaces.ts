import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
export type Workspace={code:string;name:string;databaseUrl:string;credential:string;owner:boolean};
export const ownerCode="sajat";
export const workspaceCode=/^[a-z0-9][a-z0-9-]{0,47}$/;
const hashPattern=/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/;
export function safeEqual(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function hashPassword(password:string,salt=randomBytes(16).toString("hex")){return "scrypt:"+salt+":"+scryptSync(password,salt,64).toString("hex")}
export function passwordMatches(password:string,encoded:string){if(!hashPattern.test(encoded))return false;return safeEqual(hashPassword(password,encoded.split(":")[1]),encoded)}
export function databaseIdentity(value:string){const u=new URL(value);if(!["postgres:","postgresql:"].includes(u.protocol)||!u.hostname||!u.username||!u.password||!u.pathname.slice(1)||u.hash)throw Error("Invalid database URL");return u.hostname.toLowerCase().replace(/-pooler\./,".")+":"+ (u.port||"5432") +"/"+decodeURIComponent(u.pathname.slice(1))}
export function workspaces(env:NodeJS.ProcessEnv):Workspace[]{
 const owner:Workspace={code:ownerCode,name:"Saját kereskedés",databaseUrl:env.DATABASE_URL||"",credential:env.ADMIN_PASSWORD||"",owner:true};
 const raw=env.DEALER_WORKSPACES?.trim();
 if(!raw)return [owner];
 const list:unknown=JSON.parse(raw);
 if(!Array.isArray(list)||list.length>30)throw Error("Invalid workspace configuration");
 const ids=new Set([databaseIdentity(owner.databaseUrl)]), codes=new Set([ownerCode]);
 const out=[owner];
 for(const item of list){
  if(!item||typeof item!=="object"||typeof item.code!=="string"||!workspaceCode.test(item.code)||codes.has(item.code)||typeof item.name!=="string"||!item.name.trim()||item.name.length>100||typeof item.databaseUrl!=="string"||typeof item.passwordHash!=="string"||!hashPattern.test(item.passwordHash))throw Error("Invalid workspace configuration");
  const dbId=databaseIdentity(item.databaseUrl);if(ids.has(dbId))throw Error("Duplicate workspace database");
  ids.add(dbId);codes.add(item.code);out.push({code:item.code,name:item.name.trim(),databaseUrl:item.databaseUrl,credential:item.passwordHash,owner:false});
 }
 return out;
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
