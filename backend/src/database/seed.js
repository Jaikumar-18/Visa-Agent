const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seedDatabase() {
  console.log('🌱 Seeding database...\n');

  try {
    // Create HR user
    const hrPassword = await bcrypt.hash('admin123', 10);
    const hrResult = await pool.query(
      `INSERT INTO users (email, password_hash, role, name) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['hr@visaportal.com', hrPassword, 'hr', 'HR Manager']
    );

    if (hrResult.rows.length > 0) {
      console.log('✅ Created HR user:');
      console.log('   Email: hr@visaportal.com');
      console.log('   Password: admin123');
    } else {
      console.log('ℹ️  HR user already exists');
    }

    // Create sample employee user
    const empPassword = await bcrypt.hash('emp123', 10);
    const empUserResult = await pool.query(
      `INSERT INTO users (email, password_hash, role, name) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['john.doe@example.com', empPassword, 'employee', 'John Doe']
    );

    if (empUserResult.rows.length > 0) {
      const userId = empUserResult.rows[0].id;

      // Create employee record
      const empResult = await pool.query(
        `INSERT INTO employees (
          user_id, title, first_name, last_name, email, phone,
          gender, marital_status, qualification, job_title, department,
          salary, visa_type, start_date, current_stage, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        RETURNING id`,
        [
          userId, 'Mr', 'John', 'Doe', 'john.doe@example.com', '+971501234567',
          'Male', 'Single', 'Graduate', 'Software Engineer', 'IT',
          15000, 'Employment Visa', '2025-01-01', 'pre-arrival', 'pending-documents'
        ]
      );

      const employeeId = empResult.rows[0].id;

      // Create pre-arrival stage
      await pool.query(
        `INSERT INTO pre_arrival_stage (employee_id, terms_accepted_by_hr, terms_accepted_at)
         VALUES ($1, $2, $3)`,
        [employeeId, true, new Date()]
      );

      // Create in-country stage
      await pool.query(
        `INSERT INTO in_country_stage (employee_id) VALUES ($1)`,
        [employeeId]
      );

      // Create finalization stage
      await pool.query(
        `INSERT INTO finalization_stage (employee_id) VALUES ($1)`,
        [employeeId]
      );

      console.log('\n✅ Created sample employee:');
      console.log('   Email: john.doe@example.com');
      console.log('   Password: emp123');
      console.log('   Name: John Doe');
      console.log('   Job: Software Engineer');
    } else {
      console.log('\nℹ️  Sample employee already exists');
    }

    console.log('\n✨ Database seeding completed!');
    console.log('\n📝 You can now login with:');
    console.log('   HR: hr@visaportal.com / admin123');
    console.log('   Employee: john.doe@example.com / emp123');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run seeding
seedDatabase();
