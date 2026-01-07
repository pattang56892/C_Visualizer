-- Initial database schema for C++ Visualizer
-- Run this file to set up the database

-- Drop existing tables if they exist
DROP TABLE IF EXISTS execution_states CASCADE;
DROP TABLE IF EXISTS tabs CASCADE;

-- Create tabs table
CREATE TABLE tabs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create execution_states table
CREATE TABLE execution_states (
  id SERIAL PRIMARY KEY,
  tab_id INTEGER REFERENCES tabs(id) ON DELETE CASCADE,
  steps JSONB DEFAULT '[]'::jsonb,
  console_output JSONB DEFAULT '[]'::jsonb,
  compilation_output TEXT DEFAULT '',
  assembly_code TEXT DEFAULT '',
  memory_layout JSONB DEFAULT '{}'::jsonb,
  is_complete BOOLEAN DEFAULT false,
  total_steps INTEGER DEFAULT 0,
  execution_mode VARCHAR(50) DEFAULT 'cling',
  completed_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_tabs_updated ON tabs(updated_at DESC);
CREATE INDEX idx_execution_tab ON execution_states(tab_id, completed_at DESC);
CREATE INDEX idx_execution_mode ON execution_states(execution_mode);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on tabs
CREATE TRIGGER update_tabs_updated_at
BEFORE UPDATE ON tabs
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data (optional)
INSERT INTO tabs (name, code) VALUES
('Hello World', '#include <iostream>\n\nint main() {\n    std::cout << "Hello, C++!" << std::endl;\n    return 0;\n}'),
('Variables', '#include <iostream>\n\nint main() {\n    int x = 10;\n    int y = 20;\n    int total = x + y;\n    std::cout << "Total: " << total << std::endl;\n    return 0;\n}');

-- Display success message
DO $$
BEGIN
  RAISE NOTICE 'Database schema created successfully!';
END $$;
