const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n🔧 Visa Portal Backend Setup\n');
console.log('This will help you configure your database connection.\n');

rl.question('Enter your PostgreSQL password (default: postgres): ', (password) => {
  const dbPassword = password.trim() || 'postgres';
  
  // Read .env file
  const envPath = path.join(__dirname, '.env');
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update password
  envContent = envContent.replace(/DB_PASSWORD=.*/, `DB_PASSWORD=${dbPassword}`);
  
  // Write back
  fs.writeFileSync(envPath, envContent);
  
  console.log('\n✅ Configuration updated!');
  console.log('\nNext steps:');
  console.log('1. npm run migrate  - Create database tables');
  console.log('2. npm run seed     - Add test data');
  console.log('3. npm run dev      - Start server\n');
  
  rl.close();
});
