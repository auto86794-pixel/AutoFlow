-- Csak az EREDETI CRM adatbázisban szükséges. Nem módosítja a meglévő rekordokat.
CREATE TABLE IF NOT EXISTS adc_login_rate (
 key text NOT NULL,
 bucket text NOT NULL,
 hits integer NOT NULL CHECK(hits > 0),
 PRIMARY KEY(key,bucket)
);
CREATE INDEX IF NOT EXISTS adc_login_rate_bucket_idx ON adc_login_rate(bucket);
-- Karbantartásként a 2 napnál régebbi kísérleteket törölheted:
-- DELETE FROM adc_login_rate WHERE bucket < substring(to_char(now() AT TIME ZONE 'UTC' - interval '2 days','YYYY-MM-DD"T"HH24:MI'),1,15);

-- Az eredeti adatbázis azonosítója. A meglevő adatokat nem módosítja.
BEGIN;
CREATE TABLE IF NOT EXISTS adc_workspace_identity (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
 code text NOT NULL CHECK(code ~ '^[a-z0-9][a-z0-9-]{0,47}$')
);
INSERT INTO adc_workspace_identity(singleton,code) VALUES(true,'sajat') ON CONFLICT(singleton) DO NOTHING;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM adc_workspace_identity WHERE singleton=true AND code='sajat') THEN
  RAISE EXCEPTION 'Nem az eredeti CRM adatbázisa.';
 END IF;
END $$;
COMMIT;
