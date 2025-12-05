const bcrypt = require('bcryptjs');
const { pool } = require('./src/config/database');

async function resetPassword() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('Usage: node reset_password.js <email> <new_password>');
    console.log('Example: node reset_password.js hr@visaportal.com newpass123');
    process.exit(1);
  }

  const [email, newPassword] = args;

  try {
    // Check if user exists
    const userCheck = await pool.query(
      'SELECT id, email, role, name FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (userCheck.rows.length === 0) {
      console.log(`❌ User with email "${email}" not found`);
      process.exit(1);
    }

    const user = userCheck.rows[0];
    console.log(`\nFound user:`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Role: ${user.role}`);

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [passwordHash, user.id]
    );

    console.log(`\n✅ Password reset successfully!`);
    console.log(`\nNew credentials:`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Password: ${newPassword}`);
    console.log(`\n⚠️  Make sure to share these credentials securely with the user.`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

resetPassword();
