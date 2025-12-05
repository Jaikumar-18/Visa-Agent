-- Add medical_appointment_scheduled column to in_country_stage table
ALTER TABLE in_country_stage 
ADD COLUMN IF NOT EXISTS medical_appointment_scheduled BOOLEAN DEFAULT false;
