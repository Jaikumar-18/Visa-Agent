const fs = require('fs');
const path = require('path');
const { pool } = require('./src/config/database');

async function updateCompanies() {
  console.log('🚀 Updating companies list...\n');

  try {
    const migrationPath = path.join(__dirname, 'src/database/migrations/005_update_companies.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ Companies updated successfully!\n');
    console.log('📊 26 Companies added:');
    console.log('  1. Geepas - Electronics and Appliances');
    console.log('  2. Nesto - Supermarkets and Hypermarkets');
    console.log('  3. Royalford - Homeware and Kitchenware');
    console.log('  4. Olsenmark - Electronics and Appliances');
    console.log('  5. Younglife - Garments');
    console.log('  6. Parajohn - Bags and Trolleys');
    console.log('  7. Krypton - Electronics and Home Appliances');
    console.log('  8. Babyplus - Baby Products');
    console.log('  9. Wigme - Online Shopping');
    console.log(' 10. Geepas.com - Online Shopping');
    console.log(' 11. Clarkford - Watches');
    console.log(' 12. Delcasa - Homeware and Kitchen Ware');
    console.log(' 13. Geepas Properties - Real Estate');
    console.log(' 14. Day N Day - Gift Shop');
    console.log(' 15. Kenjardene - Garments');
    console.log(' 16. Geepas Technologies - Innovations');
    console.log(' 17. Jazp.com - Online Shopping');
    console.log(' 18. Brandzone - Retail Shop');
    console.log(' 19. Yes Mobile - Retail Shop');
    console.log(' 20. Mark&Save - Retail Shop');
    console.log(' 21. Beauty World - Beauty and Health Care products');
    console.log(' 22. Geetron - Smart Solutions');
    console.log(' 23. Packwell - Packaging Products');
    console.log(' 24. TrendyMe - Fashion Brand');
    console.log(' 25. Zeal - Modest Wear');
    console.log(' 26. Gala - Supermarkets\n');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run migration
updateCompanies();
