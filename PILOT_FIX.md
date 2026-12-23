# AutoDealerCRM 1.4.1 – egyszerű pilot konfiguráció
Nincs új SQL. Az 1.4 verzió 003-as saját adatbázis sémája és a pilot 001, 002 táblái, valamint a pilot-auto adatbázis-azonosítója maradjon meg.

1. Másold a ZIP-et a meglévő F:\autoflow CRM projektbe. A marketingprojektet ne módosítsd.
2. Vercelben állítsd a DEALER_WORKSPACES változót [] értékre. Az eredeti DATABASE_URL, ADMIN_PASSWORD és SESSION_SECRET változatlan.
3. Git add, commit, push; ellenőrizd, hogy a saját belépés működik.
4. Ugyanebben a CRM Vercel projektben add hozzá a két titkos, nem NEXT_PUBLIC változót:
   PILOT_DATABASE_URL = az új autodealercrm-pilot adatbázis nyers postgresql:// kapcsolati címe (psql szó és burkoló idézőjelek nélkül).
   PILOT_PASSWORD = saját legalább 24 karakteres erős véletlen jelszó. PowerShellben például: [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
5. Save, Redeploy. Kód: sajat és a régi jelszó; illetve pilot-auto és a PILOT_PASSWORD.
6. Ha a két új változó hibás, a saját kereskedés továbbra is hozzáférhető (amennyiben az eredeti változók és adatbázis jók). A saját felületen pontos, titkot nem tartalmazó diagnosztika jelenik meg. A pilot bejelentkezést a program blokkolja.
7. Ha a pilot belépési adatai jók, de az adatbázis-azonosító vagy séma hibás, az API elutasítja a pilot hozzáférést. A külön adatbázis-azonosító ellenőrzés továbbra is kötelező.
8. Teszteld mindkét munkaterületet külön és ne használj valós ügyféladatokat a pilotban.

A PILOT_PASSWORD a Vercel szerveroldali titkos változóban van (az eredeti ADMIN_PASSWORD-hoz hasonlóan), nem a böngészőben vagy az adatbázisban. Ne oszd meg a titkokat chatben. A régi JSON-os módszer továbbra is használható több pilothoz, de a két módszert ne keverd. A pilot még nem teljesen éles SaaS; a külön adatbázisokkal végzett ellenőrzés szükséges.
