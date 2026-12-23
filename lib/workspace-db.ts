import {neon} from "@neondatabase/serverless";
import type {Workspace} from "./workspaces.ts";
// A database-level marker prevents accidentally routing a dealer to another DB,
// including connection strings using different endpoint aliases.
export async function workspaceDb(w:Workspace){
 const sql=neon(w.databaseUrl);
 const rows=await sql`SELECT code FROM adc_workspace_identity WHERE singleton=true`;
 if(rows.length!==1||rows[0].code!==w.code)throw Error("Workspace database identity mismatch");
 return sql
}
