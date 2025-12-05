-- =====================================================
-- Create Companies Table
-- =====================================================

CREATE TABLE IF NOT EXISTS companies (
  id SERIAL PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  establishment_card_number VARCHAR(100) NOT NULL UNIQUE,
  labor_contract_number VARCHAR(100) NOT NULL,
  trade_license_number VARCHAR(100),
  company_email VARCHAR(255),
  company_phone VARCHAR(50),
  company_address TEXT,
  po_box VARCHAR(50),
  city VARCHAR(100),
  emirate VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_companies_establishment_card ON companies(establishment_card_number);
CREATE INDEX idx_companies_is_active ON companies(is_active);

-- Add trigger for updated_at
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample companies
INSERT INTO companies (
  company_name, 
  establishment_card_number, 
  labor_contract_number,
  trade_license_number,
  company_email,
  company_phone,
  company_address,
  po_box,
  city,
  emirate
) VALUES 
(
  'COGNIWIDE TECHNOLOGIES - FZE',
  'EST-123456',
  'LC-2025-001',
  'TL-789456',
  'info@cogniwide.com',
  '+971 4 123 4567',
  'Office 301, Building A, Dubai Silicon Oasis',
  'P.O. Box 12345',
  'Dubai',
  'Dubai'
),
(
  'Tech Innovations LLC',
  'EST-789012',
  'LC-2025-002',
  'TL-456789',
  'contact@techinnovations.ae',
  '+971 2 987 6543',
  'Floor 5, Tower B, Abu Dhabi Business Hub',
  'P.O. Box 67890',
  'Abu Dhabi',
  'Abu Dhabi'
),
(
  'Digital Solutions FZ-LLC',
  'EST-345678',
  'LC-2025-003',
  'TL-123654',
  'hello@digitalsolutions.ae',
  '+971 6 555 1234',
  'Unit 12, Sharjah Media City',
  'P.O. Box 54321',
  'Sharjah',
  'Sharjah'
);

-- Add company_id to employees table
ALTER TABLE employees
ADD COLUMN IF NOT EXISTS company_id INTEGER REFERENCES companies(id);

CREATE INDEX IF NOT EXISTS idx_employees_company_id ON employees(company_id);
