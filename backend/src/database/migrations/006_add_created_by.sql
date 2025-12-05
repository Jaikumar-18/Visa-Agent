-- =====================================================
-- Add created_by field to track which HR created employee
-- =====================================================

ALTER TABLE employees
ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES users(id);

CREATE INDEX IF NOT EXISTS idx_employees_created_by ON employees(created_by);

-- Update existing employees to be owned by first HR user (if any)
UPDATE employees 
SET created_by = (SELECT id FROM users WHERE role = 'hr' LIMIT 1)
WHERE created_by IS NULL;
