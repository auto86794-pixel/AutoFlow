import {NextRequest,NextResponse} from "next/server";
import {workspaceDb} from "@/lib/workspace-db";
import {requestWorkspace,sameOrigin} from "@/lib/auth";
import {entitySchema,vehicleSchema} from "@/lib/model";
import {z} from "zod";
export const dynamic="force-dynamic";
const json=(v:unknown,status=200)=>NextResponse.json(v,{status,headers:{"Cache-Control":"no-store"}});
const denied=()=>json({error:"Jelentkezz be újra."},401);
const failure=()=>json({error:"Adatbázishiba. Ellenőrizd a kapcsolatot és a SQL séma telepítését."},500);
export async function GET(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();
 try{const sql=await workspaceDb(workspace);const [v,c,i]=await Promise.all([sql`SELECT (payload - 'photos') || jsonb_build_object('photoCount',jsonb_array_length(coalesce(payload->'photos','[]'::jsonb))) AS payload FROM autoflow_vehicles ORDER BY updated_at DESC`,sql`SELECT payload FROM autoflow_clients ORDER BY updated_at DESC`,sql`SELECT payload FROM autoflow_inspections ORDER BY updated_at DESC`]);return json({vehicles:v.map(x=>vehicleSchema.parse(x.payload)),clients:c.map(x=>x.payload),inspections:i.map(x=>x.payload)})}catch{return failure()}
}
export async function POST(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();if(!sameOrigin(req))return json({error:"Érvénytelen kérés."},403);
 const parsed=entitySchema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return json({error:"Hibás vagy hiányzó adatok: "+parsed.error.issues[0]?.message},400);
 try{const sql=await workspaceDb(workspace);const {kind}=parsed.data;const r=parsed.data.record;const payload=JSON.stringify(r);
 if(kind==="vehicles")await sql`INSERT INTO autoflow_vehicles(id,payload) VALUES(${r.id},${payload}::jsonb) ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload || jsonb_build_object('photos',coalesce(autoflow_vehicles.payload->'photos','[]'::jsonb)),updated_at=now()`;
 else if(parsed.data.kind==="clients"){const c=parsed.data.record;await sql`INSERT INTO autoflow_clients(id,vehicle_id,payload) VALUES(${c.id},${c.vehicleId||null},${payload}::jsonb) ON CONFLICT(id) DO UPDATE SET vehicle_id=EXCLUDED.vehicle_id,payload=EXCLUDED.payload,updated_at=now()`;}
 else await sql`INSERT INTO autoflow_inspections(id,payload) VALUES(${r.id},${payload}::jsonb) ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload,updated_at=now()`;
 return json({ok:true})}catch(e){if((e as {code?:string}).code==="23503")return json({error:"A kapcsolódó autó már nem található."},409);return failure()}
}
export async function DELETE(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return denied();if(!sameOrigin(req))return json({error:"Érvénytelen kérés."},403);
 const p=z.object({kind:z.enum(["vehicles","clients","inspections"]),id:z.uuid()}).safeParse(await req.json().catch(()=>null));if(!p.success)return json({error:"Hibás azonosító."},400);
 try{const sql=await workspaceDb(workspace);const {kind,id}=p.data;if(kind==="vehicles")await sql`DELETE FROM autoflow_vehicles WHERE id=${id}`;else if(kind==="clients")await sql`DELETE FROM autoflow_clients WHERE id=${id}`;else await sql`DELETE FROM autoflow_inspections WHERE id=${id}`;return json({ok:true})}catch(e){if((e as {code?:string}).code==="23503")return json({error:"A jármű vagy ügyfél kapcsolódó rekorddal rendelkezik. Előbb szüntesd meg a kapcsolatot vagy töröld a kapcsolódó értékesítési rekordot."},409);return failure()}
}
