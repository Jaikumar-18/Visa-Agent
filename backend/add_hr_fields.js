const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function addHRFields() {
  console.log('🚀 Adding HR fields to employees table...\n');

  try {
    const migrationPath = path.join(__dirname, 'src/database/migrations/003_add_hr_fields.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ HR fields added successfully!\n');
    console.log('New fields added:');
    console.log('  - hr_name');
    console.log('  - hr_phone');
    console.log('  - hr_email');
    console.log('  - service_type');
    console.log('  - submitted_by');
    console.log('  - submitted_user_designation\n');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run migration
addHRFields();
