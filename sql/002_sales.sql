BEGIN;
CREATE TABLE IF NOT EXISTS autoflow_sales (
 id uuid PRIMARY KEY,
 client_id uuid NOT NULL REFERENCES autoflow_clients(id) ON DELETE RESTRICT,
 vehicle_id uuid NOT NULL REFERENCES autoflow_vehicles(id) ON DELETE RESTRICT,
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (payload->>'id'=id::text AND payload->>'clientId'=client_id::text AND payload->>'vehicleId'=vehicle_id::text)
);
CREATE INDEX IF NOT EXISTS autoflow_sales_client_idx ON autoflow_sales(client_id);
CREATE INDEX IF NOT EXISTS autoflow_sales_vehicle_idx ON autoflow_sales(vehicle_id);
COMMIT;
