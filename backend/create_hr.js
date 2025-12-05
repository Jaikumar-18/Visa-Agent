const bcrypt = require('bcryptjs');
const { pool } = require('./src/config/database');

async function createHR() {
  // Get HR details from command line arguments or use defaults
  const name = process.argv[2] || 'HR Admin';
  const email = process.argv[3] || 'hr@visaportal.com';
  const password = process.argv[4] || 'hr123456';

  console.log('🚀 Creating HR user...\n');

  try {
    // Check if email already exists
    const checkResult = await pool.query(
      'SELECT id, email FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (checkResult.rows.length > 0) {
      console.log('❌ Error: Email already exists!');
      console.log(`   Email: ${email}`);
      console.log('\nPlease use a different email address.\n');
      process.exit(1);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create HR user
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role, name, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, name, role`,
      [email.toLowerCase(), passwordHash, 'hr', name, true]
    );

    const hrUser = result.rows[0];

    console.log('✅ HR user created successfully!\n');
    console.log('📋 Login Credentials:');
    console.log('   Name:     ', hrUser.name);
    console.log('   Email:    ', hrUser.email);
    console.log('   Password: ', password);
    console.log('   Role:     ', hrUser.role.toUpperCase());
    console.log('   User ID:  ', hrUser.id);
    console.log('\n🔐 Please save these credentials securely!\n');

  } catch (error) {
    console.error('❌ Failed to create HR user:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Show usage if --help is provided
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
📖 Usage:
  node create_hr.js [name] [email] [password]

📝 Examples:
  # Create HR with default credentials
  node create_hr.js

  # Create HR with custom details
  node create_hr.js "John Smith" "john@company.com" "securepass123"

  # Create HR with name and email (default password)
  node create_hr.js "Jane Doe" "jane@company.com"

🔑 Default Credentials:
  Name:     HR Admin
  Email:    hr@visaportal.com
  Password: hr123456

⚠️  Note: All parameters are optional. If not provided, defaults will be used.
  `);
  process.exit(0);
}

// Run the script
createHR();
