# AutoDealerCRM 1.4.0 – Elkülönített pilot munkaterületek

A működő CRM 1.3.3 továbbfejlesztése; NEM a marketingoldal frissítése. A meglévő eredeti adatbázis, járművek, ügyfelek, fotók és értékesítési rekordok változatlanok. A belépés új sütit használ, ezért újra be kell jelentkezni.

## 1. Saját munkaterület frissítése
- Mentsd a meglévő kódot és adatbázist, lehetőleg tesztkörnyezetben próbáld ki először. A meglévő CRM SQL Editorában futtasd a `sql/003_login_rate.sql` fájlt. Új tábla: belépési próbálkozások (HMAC-olt IP + tízperces időablak) és adatbázis-azonosító. A meglévő 001 és 002 táblákat nem módosítja.
- A ZIP fájljait a **régi F:\autoflow** mappába másold felülírással. A .git és .env fájl maradjon meg. A marketingsite-ot ne írd felül.
- Vercel meglévő CRM változói változatlanok. A `DATABASE_URL` a saját eredeti adatbázisod, `ADMIN_PASSWORD` és `SESSION_SECRET` változatlan.
- `git add .`, `git commit -m "AutoDealerCRM 1.4 pilot"`, `git push`.
- Vercel Ready után jelentkezz be a régi adminjelszóval. A kezdőoldalon a "Saját kereskedés" névnek kell megjelennie. A régi rekordokat, fotókat, ajánlatokat, létrehozást és szerkesztést ellenőrizd. Hiba esetén ne állíts be pilot ügyfelet.

## 2. Első tesztkereskedés
- Készíts külön üres PostgreSQL adatbázist, lehetőleg külön Neon projektben, ne másold le az eredetit. Ellenőrizd a szolgáltatói csomag korlátait. Az üres adatbázis SQL Editorában futtasd a 001_autoflow.sql és 002_sales.sql fájlokat.
- PowerShellben, F:\autoflow mappában: `node scripts/new-dealer.mjs pilot-auto "Pilot Autó Kft."`. Új jelszót és hash-t generál, valamint SQL-t ad az adatbázis azonosítójához. A jelszót ne küldd chatben; ne committold vagy osszd meg nyilvánosan.
- Futtasd a script által adott SQL-t KIZÁRÓLAG az üres pilot adatbázisban.
- A CRM Vercel projektjében új, titkos (nem NEXT_PUBLIC_) változó: `DEALER_WORKSPACES`. Az érték a script által adott JSON tömb, a DATABASE_URL helyére a pilot külön adatbázisának kapcsolati URL-je. Ne módosítsd az eredeti DATABASE_URL-t. Több pilot esetén a JSON tömbben további elemek adhatók meg. Azonos kód vagy azonos adatbázis-URL elutasításra kerül; az adatbázisba írt azonosítót minden adatútvonal ellenőrzi.
- Redeploy. Belépéskor megjelenik a kereskedői kód (sajat vagy pilot-auto). A pilot saját jelszót kap. A régit üres kóddal vagy sajat kóddal éred el.
- Ellenőrzés: saját autó nem jelenik meg pilotnál; pilot autó, fotó, CRM, állapotlap, értékesítési adat nem jelenik meg a saját munkaterületen. Teszteld a másik fülön nyitott régi munkaterületet is: eltérő aktív munkaterület mellett a szerver elutasítja az adatkérést. Ne használj éles ügyféladatokat a pilotban.
- Megszüntetés: töröld az adott elemet a DEALER_WORKSPACES tömbből, redeploy; az adatbázis nem törlődik. Jelszócsere: új hash, új deploy. Az aktív munkamenetek az új konfigurációnál érvénytelenné válnak. A régi deployokhoz való hozzáférést külön korlátozd.
- A belépés az eredeti adatbázisban órától függő tízperces ablakonként, IP-nként 12 próbát enged. Időszakosan töröld a 2 napnál régebbi hash-naplót a 003 SQL-ben lévő karbantartó paranccsal. Éles használat előtt további Vercel hozzáférés-védelem és biztonsági felülvizsgálat szükséges.

## Hatókör
Ez egy kézi, meghívásos pilot, legfeljebb 30 konfigurált munkaterület (nem kapacitásgarancia), munkaterületenként egy közös belépési kóddal és jelszóval. Nincs önregisztráció, több felhasználó egy kereskedésen belül, jelszó-visszaállítás, automatikus számlázás, előfizetés, központi ügyféladmin. A próbaüzem előtt külön adatbázisokban integrációs teszt szükséges. A marketing projekt változatlan.
