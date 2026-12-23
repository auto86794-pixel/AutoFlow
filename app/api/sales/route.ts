import {NextRequest,NextResponse} from "next/server";
import {workspaceDb} from "@/lib/workspace-db";
import {requestWorkspace,sameOrigin} from "@/lib/auth";
import {salesSchema} from "@/lib/sales";
import {z} from "zod";
export const dynamic="force-dynamic";
const json=(v:unknown,status=200)=>NextResponse.json(v,{status,headers:{"Cache-Control":"no-store"}});
const denied=()=>json({error:"Jelentkezz be újra."},401);
function failure(e:unknown){const code=(e as {code?:string})?.code;if(code==="42P01")return json({error:"Az értékesítési modulhoz futtasd a Neon SQL Editorban a sql/002_sales.sql fájlt."},503);if(code==="23503")return json({error:"A kapcsolódó ügyfél vagy jármű már nem található."},409);return json({error:"Az értékesítési adatok nem érhetők el. Ellenőrizd az adatbázist."},500);}
export async function GET(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();
 try{const sql=await workspaceDb(workspace);const rows=await sql`SELECT payload FROM autoflow_sales ORDER BY updated_at DESC`;return json(rows.map(x=>salesSchema.parse(x.payload)));}catch(e){return failure(e)}
}
export async function POST(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();if(!sameOrigin(req))return json({error:"Érvénytelen kérés."},403);
 const p=salesSchema.safeParse(await req.json().catch(()=>null));if(!p.success)return json({error:p.error.issues[0]?.message||"Hibás adatok."},400);
 try{const sql=await workspaceDb(workspace);const r=p.data;await sql`INSERT INTO autoflow_sales(id,client_id,vehicle_id,payload) VALUES(${r.id},${r.clientId},${r.vehicleId},${JSON.stringify(r)}::jsonb) ON CONFLICT(id) DO UPDATE SET client_id=EXCLUDED.client_id,vehicle_id=EXCLUDED.vehicle_id,payload=EXCLUDED.payload,updated_at=now()`;return json({ok:true});}catch(e){return failure(e)}
}
export async function DELETE(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();if(!sameOrigin(req))return json({error:"Érvénytelen kérés."},403);
 const p=z.object({id:z.uuid()}).safeParse(await req.json().catch(()=>null));if(!p.success)return json({error:"Hibás azonosító."},400);
 try{const sql=await workspaceDb(workspace);await sql`DELETE FROM autoflow_sales WHERE id=${p.data.id}`;return json({ok:true});}catch(e){return failure(e)}
}
