import {createHmac} from "node:crypto";
import type {NextRequest} from "next/server";
import {neon} from "@neondatabase/serverless";
import {boundWorkspace,issueSession,readSession,resolveWorkspaceConfig,databaseIdentity,workspaceCode,ownerCode,workspacePasswordMatches,type Workspace} from "./workspaces.ts";
export const cookieName="adc_workspace_session";
export function mode(){
 if(!process.env.DATABASE_URL)return process.env.ADMIN_PASSWORD||process.env.SESSION_SECRET||process.env.DEALER_WORKSPACES||process.env.PILOT_DATABASE_URL||process.env.PILOT_PASSWORD?"setup":"demo";
 if((process.env.ADMIN_PASSWORD||"").length<24||(process.env.SESSION_SECRET||"").length<32)return "setup";
 try{databaseIdentity(process.env.DATABASE_URL);return "cloud"}catch{return "setup"}
}
export function configuredWorkspaces(){return resolveWorkspaceConfig(process.env).list}
export function configurationWarning(){return resolveWorkspaceConfig(process.env).warning}
export function token(w:Workspace){return issueSession(w,process.env.SESSION_SECRET!)}
export function authorized(req:NextRequest){if(mode()!=="cloud")return null;return readSession(req.cookies.get(cookieName)?.value||"",process.env.SESSION_SECRET!,configuredWorkspaces())}
export function requestWorkspace(req:NextRequest){return boundWorkspace(authorized(req),req.nextUrl.searchParams.get("workspace"))}
export function sameOrigin(req:NextRequest){const origin=req.headers.get("origin");if(!origin)return false;try{return new URL(origin).host===req.headers.get("host")}catch{return false}}
export function authenticate(code:string,password:string){
 if(!workspaceCode.test(code)||password.length>512)return null;
 const w=configuredWorkspaces().find(x=>x.code===code);
 // Keep the existing owner credential; pilot credentials are salted hashes.
 if(!w)return null;
 return workspacePasswordMatches(w,password)?w:null
}
export async function loginAllowed(req:NextRequest){
 // Vercel-controlled address; all unknown clients share a restrictive fallback bucket.
 const ip=req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const key=createHmac("sha256",process.env.SESSION_SECRET!).update(ip).digest("hex");
 const bucket=new Date().toISOString().slice(0,16).slice(0,15); // ten-minute UTC bucket
 const sql=neon(process.env.DATABASE_URL!);
 const rows=await sql`INSERT INTO adc_login_rate (key,bucket,hits) VALUES (${key},${bucket},1) ON CONFLICT(key,bucket) DO UPDATE SET hits=adc_login_rate.hits+1 RETURNING hits`;
 return Number(rows[0].hits)<=12;
}
export {ownerCode};
