-- =====================================================
-- VISA MANAGEMENT PORTAL - DATABASE SCHEMA
-- PostgreSQL Migration Script
-- =====================================================

-- Enable UUID extension (optional, for future use)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. USERS TABLE (Authentication & Roles)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('hr', 'employee')),
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- 2. EMPLOYEES TABLE (Core Employee Data)
-- =====================================================
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  
  -- Basic Information (from CreateEmployee - HR fills)
  title VARCHAR(10),
  first_name VARCHAR(100) NOT NULL,
  first_name_arabic VARCHAR(100),
  middle_name VARCHAR(100),
  middle_name_arabic VARCHAR(100),
  last_name VARCHAR(100) NOT NULL,
  last_name_arabic VARCHAR(100),
  
  -- Personal Details (from UploadDocuments - Employee fills)
  mother_name VARCHAR(255),
  mother_name_arabic VARCHAR(255),
  religion VARCHAR(50),
  faith VARCHAR(100),
  languages_known TEXT,
  dependents_visa VARCHAR(10),
  
  -- Contact Information
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  emergency_contact_name VARCHAR(255),
  emergency_contact VARCHAR(50),
  address TEXT,
  
  -- Personal Attributes
  gender VARCHAR(20) NOT NULL,
  marital_status VARCHAR(20) NOT NULL,
  qualification VARCHAR(100) NOT NULL,
  
  -- Company Details (from CreateEmployee)
  company_name VARCHAR(255),
  establishment_card_number VARCHAR(100),
  labor_contract_number VARCHAR(100),
  
  -- Employment Details
  job_title VARCHAR(255) NOT NULL,
  department VARCHAR(100) NOT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  visa_type VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  
  -- Workflow Status
  current_stage VARCHAR(50) DEFAULT 'pre-arrival',
  status VARCHAR(50) DEFAULT 'pending-documents',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employees_user_id ON employees(user_id);
CREATE INDEX idx_employees_current_stage ON employees(current_stage);
CREATE INDEX idx_employees_status ON employees(status);

-- =====================================================
-- 3. PASSPORT_DETAILS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS passport_details (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  passport_number VARCHAR(50) NOT NULL,
  passport_type VARCHAR(50) NOT NULL,
  date_of_issue DATE NOT NULL,
  date_of_expiry DATE NOT NULL,
  
  place_of_issue_country VARCHAR(100) NOT NULL,
  place_of_issue_country_arabic VARCHAR(100),
  place_of_issue_city VARCHAR(100) NOT NULL,
  place_of_issue_city_arabic VARCHAR(100),
  
  date_of_birth DATE NOT NULL,
  country_of_birth VARCHAR(100) NOT NULL,
  country_of_birth_arabic VARCHAR(100),
  place_of_birth_city VARCHAR(100) NOT NULL,
  place_of_birth_city_arabic VARCHAR(100),
  
  present_nationality VARCHAR(100) NOT NULL,
  previous_nationality VARCHAR(100),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_passport_employee_id ON passport_details(employee_id);
CREATE INDEX idx_passport_number ON passport_details(passport_number);

-- =====================================================
-- 4. DOCUMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  document_type VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INTEGER,
  mime_type VARCHAR(100),
  
  status VARCHAR(50) DEFAULT 'pending',
  comment TEXT,
  reviewed_at TIMESTAMP,
  reviewed_by INTEGER REFERENCES users(id),
  
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_employee_id ON documents(employee_id);
CREATE INDEX idx_documents_type ON documents(document_type);
CREATE INDEX idx_documents_status ON documents(status);

-- =====================================================
-- 5. PRE_ARRIVAL_STAGE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS pre_arrival_stage (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  terms_accepted_by_hr BOOLEAN DEFAULT false,
  terms_accepted_at TIMESTAMP,
  
  documents_uploaded BOOLEAN DEFAULT false,
  documents_uploaded_at TIMESTAMP,
  
  hr_reviewed BOOLEAN DEFAULT false,
  hr_reviewed_at TIMESTAMP,
  hr_reviewed_by INTEGER REFERENCES users(id),
  
  diso_info_completed BOOLEAN DEFAULT false,
  diso_info_completed_at TIMESTAMP,
  
  entry_permit_generated BOOLEAN DEFAULT false,
  entry_permit_downloaded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_pre_arrival_employee_id ON pre_arrival_stage(employee_id);

-- =====================================================
-- 6. DISO_PORTAL_INFO TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS diso_portal_info (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  company_name VARCHAR(255),
  establishment_card_number VARCHAR(100),
  labor_contract_number VARCHAR(100),
  
  basic_salary DECIMAL(10, 2),
  housing_allowance DECIMAL(10, 2),
  transport_allowance DECIMAL(10, 2),
  other_allowances DECIMAL(10, 2),
  
  accommodation_type VARCHAR(50),
  accommodation_address TEXT,
  
  insurance_provider VARCHAR(255),
  insurance_policy_number VARCHAR(100),
  insurance_expiry_date DATE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_diso_employee_id ON diso_portal_info(employee_id);

-- =====================================================
-- 7. IN_COUNTRY_STAGE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS in_country_stage (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  arrival_updated BOOLEAN DEFAULT false,
  arrival_date DATE,
  arrival_updated_at TIMESTAMP,
  
  medical_certificate_uploaded BOOLEAN DEFAULT false,
  medical_certificate_uploaded_at TIMESTAMP,
  
  biometric_confirmed BOOLEAN DEFAULT false,
  biometric_confirmed_at TIMESTAMP,
  
  residence_visa_submitted BOOLEAN DEFAULT false,
  residence_visa_submitted_at TIMESTAMP,
  residence_visa_status VARCHAR(50),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_in_country_employee_id ON in_country_stage(employee_id);

-- =====================================================
-- 8. ARRIVAL_DETAILS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS arrival_details (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  arrival_date DATE NOT NULL,
  port_of_entry VARCHAR(255) NOT NULL,
  flight_number VARCHAR(50) NOT NULL,
  current_location VARCHAR(255) NOT NULL,
  hotel_name VARCHAR(255),
  contact_number_uae VARCHAR(50) NOT NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_arrival_employee_id ON arrival_details(employee_id);

-- =====================================================
-- 9. MEDICAL_APPOINTMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS medical_appointments (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  center VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'scheduled',
  
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  booked_by INTEGER REFERENCES users(id),
  completed_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_medical_employee_id ON medical_appointments(employee_id);
CREATE INDEX idx_medical_status ON medical_appointments(status);

-- =====================================================
-- 10. BIOMETRIC_DETAILS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS biometric_details (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  submission_date DATE NOT NULL,
  location VARCHAR(255) NOT NULL,
  reference_number VARCHAR(100) NOT NULL,
  
  confirmed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_biometric_employee_id ON biometric_details(employee_id);

-- =====================================================
-- 11. FINALIZATION_STAGE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS finalization_stage (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  contract_initiated BOOLEAN DEFAULT false,
  contract_initiated_at TIMESTAMP,
  contract_signed BOOLEAN DEFAULT false,
  contract_signed_at TIMESTAMP,
  
  mohre_submitted BOOLEAN DEFAULT false,
  mohre_submitted_at TIMESTAMP,
  mohre_approved BOOLEAN DEFAULT false,
  mohre_approved_at TIMESTAMP,
  mohre_status VARCHAR(50),
  
  visa_application_submitted BOOLEAN DEFAULT false,
  visa_application_submitted_at TIMESTAMP,
  visa_received BOOLEAN DEFAULT false,
  visa_received_at TIMESTAMP,
  visa_status VARCHAR(50),
  
  emirates_id_received BOOLEAN DEFAULT false,
  
  stamped_visa_uploaded BOOLEAN DEFAULT false,
  stamped_visa_uploaded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(employee_id)
);

CREATE INDEX idx_finalization_employee_id ON finalization_stage(employee_id);

-- =====================================================
-- 12. EMPLOYMENT_CONTRACTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS employment_contracts (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  employee_name VARCHAR(255) NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  department VARCHAR(100) NOT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  
  contract_type VARCHAR(50) NOT NULL,
  duration INTEGER,
  probation_period INTEGER,
  notice_period INTEGER,
  working_hours INTEGER,
  annual_leave INTEGER,
  
  benefits TEXT,
  additional_terms TEXT,
  
  status VARCHAR(50) DEFAULT 'pending-signature',
  
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  signed_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contracts_employee_id ON employment_contracts(employee_id);
CREATE INDEX idx_contracts_status ON employment_contracts(status);

-- =====================================================
-- 13. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_employee_id ON notifications(employee_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- =====================================================
-- 14. HR_NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS hr_notifications (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_hr_notifications_read ON hr_notifications(read);
CREATE INDEX idx_hr_notifications_created_at ON hr_notifications(created_at DESC);

-- =====================================================
-- 15. AUDIT_LOGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INTEGER,
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_employee_id ON audit_logs(employee_id);
CREATE INDEX idx_audit_created_at ON audit_logs(created_at DESC);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_passport_details_updated_at BEFORE UPDATE ON passport_details
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pre_arrival_stage_updated_at BEFORE UPDATE ON pre_arrival_stage
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diso_portal_info_updated_at BEFORE UPDATE ON diso_portal_info
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_in_country_stage_updated_at BEFORE UPDATE ON in_country_stage
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_arrival_details_updated_at BEFORE UPDATE ON arrival_details
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_appointments_updated_at BEFORE UPDATE ON medical_appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_finalization_stage_updated_at BEFORE UPDATE ON finalization_stage
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employment_contracts_updated_at BEFORE UPDATE ON employment_contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- COMPLETED
-- =====================================================
