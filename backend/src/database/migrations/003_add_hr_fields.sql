-- =====================================================
-- Add HR-specific fields to employees table
-- =====================================================

ALTER TABLE employees
ADD COLUMN IF NOT EXISTS hr_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS hr_phone VARCHAR(50),
ADD COLUMN IF NOT EXISTS hr_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS service_type VARCHAR(255),
ADD COLUMN IF NOT EXISTS submitted_by VARCHAR(255),
ADD COLUMN IF NOT EXISTS submitted_user_designation VARCHAR(255);

-- Add indexes for HR fields
CREATE INDEX IF NOT EXISTS idx_employees_hr_email ON employees(hr_email);
CREATE INDEX IF NOT EXISTS idx_employees_service_type ON employees(service_type);
