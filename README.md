# AutoFlow 1.0 – Intelligent Dealer System

Magyar nyelvű, egy kereskedésre szabott MVP. Arculat: sötétzöld, bézs, arany. Next.js App Router, React, TypeScript, Tailwind CSS 4, Neon PostgreSQL.

## 1. Git és Vercel – első kipróbálás

1. Csomagold ki a ZIP-et. A GitHub-tároló gyökere közvetlenül a `package.json` fájlt tartalmazza (ne kerüljön egy felesleges alkönyvtárba).
2. Hozz létre egy új **privát** GitHub repository-t, például `autoflow` néven. A kicsomagolt mappa tartalmát töltsd fel, a rejtett .gitignore és .env.example fájlokkal együtt.
3. Vercel → Add New → Project → importáld a GitHub tárolót. Framework: Next.js, Root Directory: a package.json helye, Build Command: alapértelmezett. Node.js 22.x ajánlott.
4. Deploy. Környezeti változók nélkül a rendszer **demó módban** indul: fiktív mintaadatok, lokális böngészőmentés. Valódi ügyféladatokat ne írj ide. Másik böngészőben nem jelennek meg a demó módosításai.
5. A demó nem migrál automatikusan Neonba. A cloud mód üres, amíg valódi autókat nem viszel fel.

## 2. Neon – tartós felhőmentés

1. A Neon Console-ban hozz létre egy új, különálló AutoFlow projektet (javasolt Frankfurt, ha elérhető). Ne használd a más meglévő alkalmazások adatbázisát.
2. A Neon SQL Editorban válaszd ki az AutoFlow projekt megfelelő branchét és adatbázisát. Másold be a `sql/001_autoflow.sql` fájl teljes tartalmát és futtasd. A séma három táblát hoz létre, meglévő adatokat nem töröl.
3. A Connect ablakból a **pooled** PostgreSQL connection stringet használva add hozzá a Vercel Settings → Environment Variables alatt a `DATABASE_URL` értéket. Ne küldd el chatben, ne írd GitHubra.
4. Hozz létre két különböző, véletlen és erős titkot jelszókezelővel:
   - `ADMIN_PASSWORD` – minimum 24 karakter; ezzel lépsz majd be.
   - `SESSION_SECRET` – minimum 32 karakter; ezt nem kell megjegyezni.
   - Alternatíva helyben: `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` (futtasd kétszer, a külön-külön kapott értékeket használd).
5. Mindhárom változót a Production környezetben add meg. Preview-hoz külön Neon branch és külön titkok ajánlottak, éles ügyféladat ne legyen a demó/preview környezetben.
6. Redeploy a Vercelben. Ekkor az alkalmazás a jelszavas belépőoldalt mutatja. Belépés után „Felhőmentés aktív” jelenik meg, amint a táblák betöltődtek.
7. Ellenőrzés: vegyél fel egy tesztautót, rögzíts ügyfelet, állapotlapot, állíts státuszt, jelentkezz ki, majd be egy másik böngészőben. Az adatoknak meg kell maradniuk. Ezután törölheted a tesztrekordokat.

## 3. Helyi fejlesztés

Node 22+ és npm szükséges.

```bash
npm ci
npm test
npm run check
npm run build
npm run dev
```

Helyi Neon teszthez készíts gitignored `.env.local` fájlt az `.env.example` alapján, elkülönített teszt branchhez. A sémát kézzel a SQL Editorban telepítsd. A build nem kér adatbázis-kapcsolatot. A cloud API a szerveren keresztül, paraméterezett SQL-lel működik. Jelszó nélkül a cloud API nem ad adatokat. A munkamenet aláírt, HttpOnly cookie-val, 8 órás időtartammal működik; a jelszó vagy a SESSION_SECRET cseréje után redeploy szükséges (az aktív sessionök visszavonásához a SESSION_SECRET-et is cserélni kell).

## 4. Modulok és üzleti logika

- **Dashboard:** aktív készlet (nem eladott autók), készlet teljes közvetlen költsége, tárgyhónapban eladott járművek, tényleges közvetlen árrés, 60 napos készletfigyelés, esedékes CRM-teendők, nem teljes állapotlapok.
- **Autókészlet:** felvétel, szerkesztés, státusz, számszerű költségek, eladási ár/dátum, keresés, szűrés és törlés. Az ügyfélhez kapcsolt autó törlése tiltott, amíg a kapcsolatot meg nem szünteted; törléskor az állapotlap is törlődik.
- **Profitkalkulátor:** bekerülés = vételár + szállítás + szerviz + ügyintézés + hirdetés + egyéb. Árrés = eladási ár – bekerülés. Megtérülés = árrés / bekerülés. Maximális beszerzési célár = tervezett eladási ár – egyéb közvetlen kiadások – célárrés. Nem adó- vagy áfakalkuláció; a közvetlen árrés nem nettó nyereség. A készleten lévő autó költségterve külön menthető.
- **Állapotfelmérés:** 12 pont, négy minősítés, megjegyzés, költségbecslés, PDF a böngésző nyomtatás funkcióján keresztül. Egy aktuális állapotlap / autó. A becslés nem módosítja automatikusan a szervizráfordítást.
- **CRM:** név, telefon, e-mail, keret, igény, készletautó kapcsolása, 7 értékesítési szakasz, utánkövetési dátum és megjegyzés.
- **Adatmentés:** JSON export (járművek, ügyfelek, állapotlapok). Ez manuális export, nem automatikus backup és nincs visszaimport funkció. A fájl érzékeny adatokat tartalmazhat, tárold biztonságosan.

## 5. Korlátok és következő verzió

Ez egy egyfelhasználós / egy kereskedéses MVP, nem többkereskedős SaaS. Egyetlen erős megosztott admin titkot használ, nincs külön felhasználói fiók, MFA vagy szerveroldali brute-force rate limiting. Éles kereskedelmi használat előtt ajánlott egyedi fiókokra, MFA-ra, szerepkörökre, naplózásra, rate limitingre, valamint adatkezelési és mentési eljárásra fejleszteni. A kód nem tartalmaz AI-t, automatikus külső hirdetésfeltöltést, fényképfeltöltést, számlázást vagy online fizetést. Az állapotfelmérés nem műszaki garancia.

## 6. Tesztelési ellenőrzőlista

- `npm test`: pénzügyi képletek, eladott autó validálása, CRM és állapotlap mezővalidálása.
- `npm run check`: TypeScript.
- `npm run build`: Vercel-kompatibilis production build.
- Böngésző: demó rögzítés, szerkesztés, állapotlap, CRM, szűrés, profitkalkulátor, újratöltés és mobilnézet.
- A tényleges Neon-kapcsolatot a saját adatbázis létrehozása és az env változók beállítása után kell ellenőrizni.

Cívis Web Stúdió · AutoFlow 1.0
