import { randomBytes,scryptSync } from 'node:crypto';
const [code,name]=process.argv.slice(2);
if(!code||!name||!(/^[a-z0-9][a-z0-9-]{0,47}$/).test(code)||code==='sajat'||name.length>100){
 console.error('Használat: node scripts/new-dealer.mjs pilot-auto "Pilot Autó Kft."');process.exit(1)
}
const password=randomBytes(24).toString('base64url'),salt=randomBytes(16).toString('hex'),passwordHash='scrypt:'+salt+':'+scryptSync(password,salt,64).toString('hex');
console.log('\nEgyszeri kereskedői jelszó (bizalmas, mentsd el biztonságosan): '+password);
console.log('\nVercel DEALER_WORKSPACES (a DATABASE_URL helyére az ÜRES, külön adatbázis URL-je kerül):');
console.log(JSON.stringify([{code,name,databaseUrl:"DATABASE_URL",passwordHash}],null,2));
console.log('\nAz ÚJ, KÜLÖN pilot adatbázis SQL Editorában, 001 és 002 után futtasd:\n'+
"BEGIN;\nCREATE TABLE IF NOT EXISTS adc_workspace_identity (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), code text NOT NULL CHECK(code ~ '^[a-z0-9][a-z0-9-]{0,47}$'));\n"+
"INSERT INTO adc_workspace_identity(singleton,code) VALUES(true,'"+code+"') ON CONFLICT(singleton) DO NOTHING;\n"+
"DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM adc_workspace_identity WHERE singleton=true AND code='"+code+"') THEN RAISE EXCEPTION 'Rossz adatbazis'; END IF; END $$;\nCOMMIT;");
