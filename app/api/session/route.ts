import {workspaceDb} from "@/lib/workspace-db";
import {NextRequest,NextResponse} from "next/server";
import {mode,authorized,cookieName,authenticate,sameOrigin,token,loginAllowed,ownerCode,configuredWorkspaces,configurationWarning} from "@/lib/auth";
export const dynamic="force-dynamic";
const json=(v:unknown,status=200)=>NextResponse.json(v,{status,headers:{"Cache-Control":"no-store"}});
const publicWorkspace=(w:{code:string;name:string})=>({code:w.code,name:w.name});
export function GET(req:NextRequest){const w=authorized(req);return json({mode:mode(),authenticated:!!w,workspace:w?publicWorkspace(w):null,pilot:mode()==="cloud"&&configuredWorkspaces().length>1,configurationWarning:w?.owner?configurationWarning():null,pilotUnavailable:mode()==="cloud"&&!!configurationWarning()})}
export async function POST(req:NextRequest){
 if(mode()!=="cloud"||!sameOrigin(req))return json({error:"A bejelentkezés nem elérhető."},403);
 const raw=await req.text();if(raw.length>4000)return json({error:"Érvénytelen kérés."},400);
 let body;try{body=JSON.parse(raw)}catch{return json({error:"Érvénytelen kérés."},400)}
 if(typeof body?.password!=="string"||body.password.length>512||typeof (body.code??ownerCode)!=="string")return json({error:"Hibás belépési adatok."},401);
 try{if(!await loginAllowed(req))return json({error:"Túl sok belépési kísérlet. Próbálkozz később."},429)}catch{return json({error:"Belépés átmenetileg nem elérhető. Ellenőrizd a 003_login_rate.sql sémát."},503)}
 const w=authenticate(body.code||ownerCode,body.password);if(!w)return json({error:"Hibás kereskedői kód vagy jelszó."},401);
 try{await workspaceDb(w)}catch{return json({error:"A munkaterület adatbázisa nincs megfelelően beállítva."},503)}
 const res=json({ok:true,workspace:publicWorkspace(w)});res.cookies.set(cookieName,token(w),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:28800});return res;
}
export function DELETE(req:NextRequest){if(!sameOrigin(req))return json({error:"Érvénytelen kérés."},403);const res=json({ok:true});res.cookies.set(cookieName,"",{path:"/",maxAge:0,httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production"});return res;}
