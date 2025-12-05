const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function addCreatedBy() {
  console.log('🚀 Adding created_by field to employees table...\n');

  try {
    const migrationPath = path.join(__dirname, 'src/database/migrations/006_add_created_by.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ created_by field added successfully!\n');
    console.log('📋 Changes:');
    console.log('  - Added created_by column to employees table');
    console.log('  - Links each employee to the HR who created them');
    console.log('  - Existing employees assigned to first HR user\n');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run migration
addCreatedBy();
