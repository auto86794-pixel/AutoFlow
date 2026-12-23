import {NextRequest,NextResponse} from "next/server";
import {workspaceDb} from "@/lib/workspace-db";
import {requestWorkspace,sameOrigin} from "@/lib/auth";
import {z} from "zod";
export const dynamic="force-dynamic";
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{"Cache-Control":"no-store"}});
const id=z.uuid();
const photoSchema=z.object({id,vehicleId:id,data:z.string().max(280000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/)});
export async function GET(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace)return json({error:"Jelentkezz be újra."},401);
 const vehicleId=id.safeParse(req.nextUrl.searchParams.get("vehicleId"));if(!vehicleId.success)return json({error:"Érvénytelen jármű."},400);
 try{const sql=await workspaceDb(workspace);
 const rows=await sql`SELECT coalesce(payload->'photos','[]'::jsonb) AS photos FROM autoflow_vehicles WHERE id=${vehicleId.data}`;
 if(!rows.length)return json({error:"A jármű nem található."},404);
 const photos=rows[0].photos as {id:string,data:string}[];
 if(req.nextUrl.searchParams.has("cover")){if(!photos.length)return json({error:"Nincs fotó."},404);let bytes=Buffer.from(photos[0].data.split(",")[1],"base64");return new NextResponse(bytes,{headers:{"Content-Type":"image/jpeg","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}})}
 return json({photos});
 }catch{return json({error:"A fotók betöltése sikertelen."},500)}
}
export async function POST(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace||!sameOrigin(req))return json({error:"Nincs jogosultság."},403);
 const parsed=photoSchema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return json({error:"A kép nem megfelelő vagy túl nagy."},400);
 const p=parsed.data;const bytes=Buffer.from(p.data.split(",")[1],"base64");if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return json({error:"Csak JPEG kép tölthető fel."},400);
 try{const sql=await workspaceDb(workspace);const photo=JSON.stringify([{id:p.id,data:p.data}]);
 const rows=await sql`UPDATE autoflow_vehicles SET payload=jsonb_set(payload,'{photos}',coalesce(payload->'photos','[]'::jsonb) || ${photo}::jsonb,true) WHERE id=${p.vehicleId} AND jsonb_array_length(coalesce(payload->'photos','[]'::jsonb))<5 RETURNING id`;
 if(!rows.length)return json({error:"Legfeljebb 5 fotó tölthető fel, vagy a jármű már nem létezik."},409);return json({ok:true});
 }catch{return json({error:"A kép mentése sikertelen."},500)}
}
export async function DELETE(req:NextRequest){
 const workspace=requestWorkspace(req);if(!workspace||!sameOrigin(req))return json({error:"Nincs jogosultság."},403);
 const p=z.object({vehicleId:id,id}).safeParse(await req.json().catch(()=>null));if(!p.success)return json({error:"Érvénytelen fotó."},400);
 try{const sql=await workspaceDb(workspace);await sql`UPDATE autoflow_vehicles SET payload=jsonb_set(payload,'{photos}',(SELECT coalesce(jsonb_agg(x ORDER BY ord),'[]'::jsonb) FROM jsonb_array_elements(coalesce(payload->'photos','[]'::jsonb)) WITH ORDINALITY AS a(x,ord) WHERE x->>'id' <> ${p.data.id}),true) WHERE id=${p.data.vehicleId}`;return json({ok:true})}catch{return json({error:"A kép törlése sikertelen."},500)}
}
