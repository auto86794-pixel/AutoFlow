import {NextRequest,NextResponse} from "next/server";
import {mode,authorized,cookieName,safeEqual,sameOrigin,token} from "@/lib/auth";
export const dynamic="force-dynamic";
export function GET(req:NextRequest){return NextResponse.json({mode:mode(),authenticated:authorized(req)},{headers:{"Cache-Control":"no-store"}})}
export async function POST(req:NextRequest){
 if(mode()!=="cloud"||!sameOrigin(req))return NextResponse.json({error:"A bejelentkezés nem elérhető."},{status:403});
 const body=await req.json().catch(()=>null);
 if(typeof body?.password!=="string"||body.password.length>512||!safeEqual(body.password,process.env.ADMIN_PASSWORD!))return NextResponse.json({error:"Hibás belépési jelszó."},{status:401});
 const res=NextResponse.json({ok:true});res.cookies.set(cookieName,token(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:28800});return res;
}
export function DELETE(req:NextRequest){if(!sameOrigin(req))return NextResponse.json({error:"Érvénytelen kérés."},{status:403});const res=NextResponse.json({ok:true});res.cookies.set(cookieName,"",{path:"/",maxAge:0,httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production"});return res;}
