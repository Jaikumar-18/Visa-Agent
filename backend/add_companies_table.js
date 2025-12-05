const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function addCompaniesTable() {
  console.log('🚀 Creating companies table and adding sample data...\n');

  try {
    const migrationPath = path.join(__dirname, 'src/database/migrations/004_create_companies_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ Companies table created successfully!\n');
    console.log('📊 Sample companies added:');
    console.log('  1. COGNIWIDE TECHNOLOGIES - FZE');
    console.log('  2. Tech Innovations LLC');
    console.log('  3. Digital Solutions FZ-LLC\n');
    console.log('✅ company_id column added to employees table\n');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run migration
addCompaniesTable();
