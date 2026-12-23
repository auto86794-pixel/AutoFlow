# AutoDealerCRM 1.4.0 – Kereskedői pilot

Telepítés és próbaüzem: **PILOT_SETUP.md**. Kötelező az eredeti CRM adatbázisban először a sql/003_login_rate.sql futtatása. Ne módosítsd a marketing projektet.

---

# AutoDealerCRM 1.3.3 – új márkanév

A korábbi AutoFlow alkalmazás új megjelenített márkaneve **AutoDealerCRM**. A belépőoldal, az oldalsáv, a navigáció, a lábléc, a böngészőlap címe és az új exportok neve frissült. Az autófotók, színek, funkciók és a jelszavas belépés nem változtak. A meglévő adatbázis-táblák, localStorage-kulcsok, munkamenet-süti, valamint a korábbi ajánlatazonosítók változatlanok a kompatibilitás érdekében. Nincs új SQL és nincs szükség új Git-projektre. A saját domain Vercel/DNS hozzárendelése külön lépés.

---

# AutoFlow 1.3.2 – Prémium belépőoldal

A jelszavas belépés teljes képernyős autós háttérrel, sötétzöld üveghatású panellel és arany gombbal jelenik meg. A hitelesítés, meglévő környezeti változók és adatbázis változatlan. Kicsomagolás után git add ., commit, push; Vercel Ready után kijelentkezéssel ellenőrizd az új belépőoldalt, majd a meglévő jelszóval jelentkezz be.

# AutoFlow 1.3.1 – Modern autófotó az áttekintésen

Az 1.3-as verzió dashboard fejlécében egy átlátszó WebP autófotó jelenik meg ovális, finom háttérátmenettel. Nincs új SQL vagy környezeti változó. Az 1.3 tartalmát megőrzi.

# AutoFlow 1.3 – Értékesítési központ

## Frissítés 1.2-ről
1. A Neon SQL Editorban, a meglévő AutoFlow adatbázison futtasd a `sql/002_sales.sql` teljes tartalmát. Ez csak egy új táblát és indexeket hoz létre, nem törli a korábbi adatokat. Friss telepítéskor előtte a 001-es sémát is telepítsd.
2. Csomagold ki a ZIP-et és másold a tartalmát a meglévő Git-projektbe, a .git és .env fájlokat hagyd érintetlenül. A Vercel Environment Variables változatlanok.
3. PowerShellben, a projektgyökérben:

```bash
git add .
git commit -m "AutoFlow 1.3 - ertekesitesi kozpont"
git push
```

4. Vercel Ready után: Értékesítési központ → Új ajánlat. Legalább egy ügyfél és jármű szükséges. A mentett ajánlat sorában a nyomtató ikon nyitja meg a nyomtatható dokumentumot; a böngésző nyomtatási párbeszédében válaszd a Mentés PDF-ként lehetőséget.
5. Ajánlatok: mentett ügyfél- és járműnevek, ajánlati ár, határidő, kereskedés és feltételek. A belső megjegyzés nem nyomtatódik.
6. Próbaút: nap, időpont, ügyfél, jármű és állapot. Foglaló: megállapodás szerinti ár, összeg, határidő, státusz és számított különbözet. Ez belső nyilvántartás, nem pénzmozgás vagy jogi dokumentum. Nem írja át automatikusan a készlet illetve CRM státuszát.
7. Naptár: nyitott ajánlatok és foglalók határideje, próbaút, ügyfél-utánkövetés, lejárt teendők. Hónaponként lapozható.
8. Az Értékesítési mentés gomb külön JSON-fájlba exportálja az értékesítési rekordokat. Az eredeti JSON-mentés nem tartalmazza ezeket; a teljes mentéshez Neon adatbázismentés szükséges. Kapcsolt jármű vagy ügyfél törlését az új táblával rendelkező adatbázis blokkolja, amíg kapcsolt értékesítési rekord van.
9. A dokumentumfeltöltés, automatikus e-mail, valódi fizetés és elektronikus aláírás nem része ennek a verziónak.

---
# AutoFlow 1.2 – Vezetői elemzések

## Frissítés 1.1-ről
A ZIP teljes tartalmát másold a meglévő AutoFlow Git-projekt gyökerébe (a .git könyvtárat ne töröld). Nem kell új SQL, új adatbázis vagy környezeti változó. A korábbi járművek, képek, költségek és ügyféladatok megmaradnak. A számítások olvasási műveletek, a meglévő adatmodellt nem módosítják.

```bash
git add .
git commit -m "AutoFlow 1.2 - vezetoi elemzesek"
git push
```

A Vercel Ready állapot után nyisd meg a **Vezetői elemzések** menüt. Az Áttekintésről is elérhető.

- 3, 6 vagy 12 naptári hónap, a tárgyhónapot a mai napig számolva. Havi eladási darabszám, eladási árbevétel és közvetlen árrés grafikon, valamint havonkénti pontos táblázat.
- Márkánkénti átlagos értékesítési idő: csak a kiválasztott időszak eladott autói, érvényes beérkezési és eladási dátummal; a mintaszám is látható.
- Aktív készlet: 0–29, 30–59, 60–89 és 90+ nap, bekerülési tőke, ismeretlen vagy hibás dátum külön.
- 60+ napos aktív járművek listája, közvetlen adatlappal.
- CRM aktuális státusz szerinti darabszámai, nem konverziós riport.
- A történeti mutatók a jelenlegi rekordokból számolódnak, nem megváltoztathatatlan naplóból. A járművek törlése vagy szerkesztése a kimutatást módosítja. Az árrés nem adózott nyereség.
- A meglévő 1.1 Excel-export változatlan.

## Korábbi verzió (1.1)

# AutoFlow 1.1 – frissítés a működő 1.0-ról

## Telepítés meglévő AutoFlow projektbe

1. Csomagold ki az 1.1 ZIP-et. A meglévő helyi GitHub-projekt gyökerébe másold a tartalmát, és írd felül az azonos nevű fájlokat. A meglévő .git könyvtárat ne töröld, és ne hozz létre új repository-t.
2. A meglévő Vercel Environment Variables változókat hagyd változatlanul (DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET).
3. **Nem kell új SQL-t futtatni vagy Neon projektet létrehozni.** Az új mezők opcionális JSONB-adatok, a régi rekordokat a program automatikusan alapértelmezett mezőkkel olvassa. A fotókat a meglévő járműrekordban, külön JSON-tömbben tárolja; a készletlista nem tölti le a fotóbájtokat. A normál szerkesztés megőrzi a fotókat.
4. A meglévő Git könyvtárban:

```bash
git add .
git commit -m "AutoFlow 1.1 - jarmuadatlap, foto, koltsegnaplo, hirdetes, elemzo, Excel"
git push
```

5. Várd meg a Vercel zöld Ready állapotát. Ellenőrizd a korábbi autót és annak bekerülési költségét. Az 1.0 után újra nem szükséges bejelentkezni, ha a munkamenet még érvényes.

## Újdonságok

- **Autófotók:** Autókészlet → Fotók (kamera ikon). Először mentsd az autót. Autónként legfeljebb 5 JPG, PNG vagy WebP kép, max. 20 MB eredeti feltöltés, kliensoldalon max. 1000 px és kb. 200 KB JPEG-re tömörítés. Az első a borítókép. Csak bejelentkezett felhasználó fér hozzá a felhőfotókhoz. A demófotók helyi böngészőtárban vannak.
- **Részletes adatlap:** motor, kW, karosszéria, szín, műszaki vizsga lejárata, szervizelőélet, felszereltség; külön nyilvános hirdetési megjegyzés.
- **Költségnapló:** járműadatlapon tétel dátummal, kategóriával és összeggel. A napló összege hozzáadódik az 1.0 alapráfordításaihoz. **Ne könyveld kétszer ugyanazt a kiadást!** A költségnapló tételei a jármű mentésekor tárolódnak.
- **Hirdetéskészítő:** három szerkeszthető, másolható sablon. Csak rögzített nyilvános adatokat használ; a belső megjegyzés, VIN, rendszám, beszerzési ár és ügyfélinformáció nem kerül bele. Nem tölt automatikusan külső portálra.
- **Beszerzési elemző:** célár, közvetlen árrés, kézzel megadott összehasonlítók mediánja, állapotlap és dokumentáció alapján ellenőrzési javaslatok. Szabályalapú, nem élő piaci adatforrás és nem AI diagnózis.
- **Kimutatások:** tényleges XLSX-fájl, három munkalap (Készlet, Pénzügyi összesítés, Költségnapló). Számértékként exportálja a pénzügyi adatokat. Nem tartalmaz fotókat vagy ügyfél-elérhetőséget.
- A meglévő JSON-export a rekordokat és a költségnaplót tartalmazza, a képfájlok bájtjait nem. Teljes adatmentéshez a Neon adatbázis mentése szükséges. Ha már rögzítettél 1.1 adatokat, ne telepítsd vissza az 1.0 kódot, mert szerkesztéskor az új mezők elveszhetnek.

## Ellenőrzés

Automatizált modelltesztek, TypeScript-ellenőrzés és production build. Az éles Neon táblákra az új olvasási kifejezés kompatibilitását csak olvasó lekérdezéssel ellenőriztük; felhőbeli képfeltöltést a telepített 1.1-en kell ellenőrizni.

---
# Első telepítés (1.0 alapok, 1.1-re is érvényes)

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
