BEGIN;
CREATE TABLE IF NOT EXISTS autoflow_vehicles (
 id uuid PRIMARY KEY, payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (payload->>'id'=id::text)
);
CREATE TABLE IF NOT EXISTS autoflow_clients (
 id uuid PRIMARY KEY, vehicle_id uuid REFERENCES autoflow_vehicles(id) ON DELETE RESTRICT,
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (payload->>'id'=id::text),
 CHECK (coalesce(payload->>'vehicleId','')=coalesce(vehicle_id::text,''))
);
CREATE INDEX IF NOT EXISTS autoflow_clients_vehicle_idx ON autoflow_clients(vehicle_id);
CREATE TABLE IF NOT EXISTS autoflow_inspections (
 id uuid PRIMARY KEY REFERENCES autoflow_vehicles(id) ON DELETE CASCADE,
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (payload->>'id'=id::text AND payload->>'vehicleId'=id::text)
);
COMMIT;
