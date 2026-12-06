CREATE TABLE IF NOT EXISTS planner_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_type VARCHAR(50) NOT NULL UNIQUE,
    percentage DECIMAL(5, 2) NOT NULL CHECK (percentage > 0 AND percentage <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_planner_targets_asset_type ON planner_targets(asset_type);

ALTER TABLE planner_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users full access on planner_targets"
ON planner_targets
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');