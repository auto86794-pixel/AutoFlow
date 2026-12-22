import {createHmac,timingSafeEqual} from "node:crypto";
import {NextRequest} from "next/server";
export const cookieName="autoflow_session";
export function mode(){return !process.env.DATABASE_URL?((process.env.ADMIN_PASSWORD||process.env.SESSION_SECRET)?"setup":"demo"):(process.env.ADMIN_PASSWORD||"").length>=24&&(process.env.SESSION_SECRET||"").length>=32?"cloud":"setup";}
const sign=(v:string)=>createHmac("sha256",process.env.SESSION_SECRET||"").update(v).digest("base64url");
export function safeEqual(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function token(){const v=String(Date.now()+8*3600000);return v+"."+sign(v)}
export function authorized(req:NextRequest){if(mode()!=="cloud")return false;const raw=req.cookies.get(cookieName)?.value||"";const [v,s,extra]=raw.split(".");return !extra&&!!s&&Number(v)>Date.now()&&safeEqual(s,sign(v))}
export function sameOrigin(req:NextRequest){const origin=req.headers.get("origin");if(!origin)return false;try{return new URL(origin).host===req.headers.get("host")}catch{return false}}
