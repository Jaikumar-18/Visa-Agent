const { query, transaction } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const bcrypt = require('bcryptjs');
const { sendWelcomeEmail } = require('../services/emailService');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (HR only)
const getAllEmployees = asyncHandler(async (req, res) => {
  const result = await query(`
    SELECT 
      e.*,
      u.email as user_email,
      pas.terms_accepted_by_hr,
      pas.documents_uploaded,
      pas.hr_reviewed,
      pas.diso_info_completed,
      pas.entry_permit_generated,
      ics.arrival_updated,
      ics.medical_appointment_scheduled,
      ics.medical_certificate_uploaded,
      ics.biometric_confirmed,
      ics.residence_visa_submitted,
      fs.contract_initiated,
      fs.contract_signed,
      fs.mohre_submitted,
      fs.mohre_approved,
      fs.visa_application_submitted,
      fs.visa_received,
      fs.stamped_visa_uploaded
    FROM employees e
    LEFT JOIN users u ON e.user_id = u.id
    LEFT JOIN pre_arrival_stage pas ON e.id = pas.employee_id
    LEFT JOIN in_country_stage ics ON e.id = ics.employee_id
    LEFT JOIN finalization_stage fs ON e.id = fs.employee_id
    ORDER BY e.created_at DESC
  `);

  res.json({
    success: true,
    count: result.rows.length,
    employees: result.rows
  });
});

// @desc    Get employee by ID with full details
// @route   GET /api/employees/:id
// @access  Private
const getEmployeeById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Get employee with all related data
  const employeeResult = await query(`
    SELECT e.*, u.email as user_email, u.password_hash
    FROM employees e
    LEFT JOIN users u ON e.user_id = u.id
    WHERE e.id = $1
  `, [id]);

  if (employeeResult.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  const employee = employeeResult.rows[0];

  // Get passport details
  const passportResult = await query(
    'SELECT * FROM passport_details WHERE employee_id = $1',
    [id]
  );

  // Get documents
  const documentsResult = await query(
    'SELECT * FROM documents WHERE employee_id = $1 ORDER BY uploaded_at DESC',
    [id]
  );

  // Get pre-arrival stage
  const preArrivalResult = await query(
    'SELECT * FROM pre_arrival_stage WHERE employee_id = $1',
    [id]
  );

  // Get DISO info
  const disoResult = await query(
    'SELECT * FROM diso_portal_info WHERE employee_id = $1',
    [id]
  );

  // Get in-country stage
  const inCountryResult = await query(
    'SELECT * FROM in_country_stage WHERE employee_id = $1',
    [id]
  );

  // Get arrival details
  const arrivalResult = await query(
    'SELECT * FROM arrival_details WHERE employee_id = $1',
    [id]
  );

  // Get medical appointments
  const medicalResult = await query(
    'SELECT * FROM medical_appointments WHERE employee_id = $1 ORDER BY appointment_date DESC',
    [id]
  );

  // Get biometric details
  const biometricResult = await query(
    'SELECT * FROM biometric_details WHERE employee_id = $1',
    [id]
  );

  // Get finalization stage
  const finalizationResult = await query(
    'SELECT * FROM finalization_stage WHERE employee_id = $1',
    [id]
  );

  // Get contract
  const contractResult = await query(
    'SELECT * FROM employment_contracts WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 1',
    [id]
  );

  // Get notifications
  const notificationsResult = await query(
    'SELECT * FROM notifications WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 20',
    [id]
  );

  // Remove password hash from response
  delete employee.password_hash;

  // Flatten workflow status fields for easier frontend access
  const preArrival = preArrivalResult.rows[0] || {};
  const inCountry = inCountryResult.rows[0] || {};
  const finalization = finalizationResult.rows[0] || {};
  const passportDetails = passportResult.rows[0] || {};
  const arrivalDetails = arrivalResult.rows[0] || {};

  res.json({
    success: true,
    employee: {
      ...employee,
      // Flattened workflow status fields
      documents_uploaded: preArrival.documents_uploaded || false,
      hr_reviewed: preArrival.hr_reviewed || false,
      diso_info_completed: preArrival.diso_info_completed || false,
      entry_permit_generated: preArrival.entry_permit_generated || false,
      arrival_updated: inCountry.arrival_updated || false,
      medical_appointment_scheduled: inCountry.medical_appointment_scheduled || false,
      medical_certificate_uploaded: inCountry.medical_certificate_uploaded || false,
      biometric_confirmed: inCountry.biometric_confirmed || false,
      residence_visa_submitted: inCountry.residence_visa_submitted || false,
      contract_initiated: finalization.contract_initiated || false,
      contract_signed: finalization.contract_signed || false,
      mohre_submitted: finalization.mohre_submitted || false,
      mohre_approved: finalization.mohre_approved || false,
      visa_application_submitted: finalization.visa_application_submitted || false,
      visa_received: finalization.visa_received || false,
      stamped_visa_uploaded: finalization.stamped_visa_uploaded || false,
      // Flattened passport details
      passport_number: passportDetails.passport_number || null,
      passport_type: passportDetails.passport_type || null,
      date_of_issue: passportDetails.date_of_issue || null,
      date_of_expiry: passportDetails.date_of_expiry || null,
      place_of_issue_country: passportDetails.place_of_issue_country || null,
      place_of_issue_country_arabic: passportDetails.place_of_issue_country_arabic || null,
      place_of_issue_city: passportDetails.place_of_issue_city || null,
      place_of_issue_city_arabic: passportDetails.place_of_issue_city_arabic || null,
      date_of_birth: passportDetails.date_of_birth || null,
      country_of_birth: passportDetails.country_of_birth || null,
      country_of_birth_arabic: passportDetails.country_of_birth_arabic || null,
      place_of_birth_city: passportDetails.place_of_birth_city || null,
      place_of_birth_city_arabic: passportDetails.place_of_birth_city_arabic || null,
      present_nationality: passportDetails.present_nationality || null,
      previous_nationality: passportDetails.previous_nationality || null,
      // Flattened arrival details
      arrival_date: arrivalDetails.arrival_date || null,
      port_of_entry: arrivalDetails.port_of_entry || null,
      flight_number: arrivalDetails.flight_number || null,
      current_location: arrivalDetails.current_location || null,
      hotel_name: arrivalDetails.hotel_name || null,
      contact_number_uae: arrivalDetails.contact_number_uae || null,
      // Nested objects for detailed info (still available)
      passportDetails: passportDetails,
      documents: documentsResult.rows,
      preArrival: preArrival,
      disoPortalInfo: disoResult.rows[0] || null,
      inCountry: inCountry,
      arrivalDetails: arrivalDetails,
      medicalAppointments: medicalResult.rows,
      biometricDetails: biometricResult.rows[0] || null,
      finalization: finalization,
      contract: contractResult.rows[0] || null,
      notifications: notificationsResult.rows
    }
  });
});

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private (HR only)
const createEmployee = asyncHandler(async (req, res) => {
  const {
    // Basic info
    title, firstName, firstNameArabic, middleName, middleNameArabic,
    lastName, lastNameArabic, email, phone, gender, maritalStatus,
    qualification, companyName, establishmentCardNumber, laborContractNumber,
    // HR Details
    hrName, hrPhone, hrEmail, serviceType, submittedBy, submittedUserDesignation,
    // Employment Details
    jobTitle, department, salary, visaType, startDate
  } = req.body;

  // Validation
  if (!firstName || !lastName || !email || !phone || !gender || 
      !maritalStatus || !qualification || !jobTitle || !department || 
      !salary || !visaType || !startDate) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields'
    });
  }

  // Use transaction to ensure data consistency
  const result = await transaction(async (client) => {
    // Generate password
    const password = 'emp' + Math.random().toString(36).slice(-6);
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user account
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, name)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [email.toLowerCase(), passwordHash, 'employee', `${firstName} ${lastName}`]
    );

    const userId = userResult.rows[0].id;

    // Create employee record
    const employeeResult = await client.query(
      `INSERT INTO employees (
        user_id, title, first_name, first_name_arabic, middle_name, middle_name_arabic,
        last_name, last_name_arabic, email, phone, gender, marital_status,
        qualification, company_name, establishment_card_number, labor_contract_number,
        hr_name, hr_phone, hr_email, service_type, submitted_by, submitted_user_designation,
        job_title, department, salary, visa_type, start_date, current_stage, status, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30)
      RETURNING id`,
      [
        userId, title, firstName, firstNameArabic, middleName, middleNameArabic,
        lastName, lastNameArabic, email, phone, gender, maritalStatus,
        qualification, companyName, establishmentCardNumber, laborContractNumber,
        hrName, hrPhone, hrEmail, serviceType, submittedBy, submittedUserDesignation,
        jobTitle, department, salary, visaType, startDate, 'pre-arrival', 'pending-documents', req.user.id
      ]
    );

    const employeeId = employeeResult.rows[0].id;

    // Create workflow stages
    await client.query(
      `INSERT INTO pre_arrival_stage (employee_id, terms_accepted_by_hr, terms_accepted_at)
       VALUES ($1, $2, $3)`,
      [employeeId, true, new Date()]
    );

    await client.query(
      'INSERT INTO in_country_stage (employee_id) VALUES ($1)',
      [employeeId]
    );

    await client.query(
      'INSERT INTO finalization_stage (employee_id) VALUES ($1)',
      [employeeId]
    );

    // Create welcome notification
    await client.query(
      `INSERT INTO notifications (employee_id, message, type)
       VALUES ($1, $2, $3)`,
      [
        employeeId,
        `Welcome! Your account has been created. Login with email: ${email} and password: ${password}`,
        'success'
      ]
    );

    return { employeeId, userId, password };
  });

  // Send welcome email with credentials
  try {
    await sendWelcomeEmail({
      email: email,
      firstName: firstName,
      lastName: lastName,
      password: result.password
    });
    console.log(`✅ Welcome email sent to ${email}`);
  } catch (emailError) {
    console.error('⚠️ Failed to send welcome email:', emailError.message);
    // Don't fail the request if email fails, just log it
  }

  res.status(201).json({
    success: true,
    message: 'Employee created successfully',
    employeeId: result.employeeId,
    password: result.password,
    email: email
  });
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // Check if employee exists
  const checkResult = await query(
    'SELECT id FROM employees WHERE id = $1',
    [id]
  );

  if (checkResult.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  // Build dynamic update query
  const allowedFields = [
    'title', 'first_name', 'first_name_arabic', 'middle_name', 'middle_name_arabic',
    'last_name', 'last_name_arabic', 'mother_name', 'mother_name_arabic',
    'religion', 'faith', 'languages_known', 'dependents_visa',
    'email', 'phone', 'emergency_contact_name', 'emergency_contact', 'address',
    'gender', 'marital_status', 'qualification',
    'company_name', 'establishment_card_number', 'labor_contract_number',
    'hr_name', 'hr_phone', 'hr_email', 'service_type', 'submitted_by', 'submitted_user_designation',
    'job_title', 'department', 'salary', 'visa_type', 'start_date',
    'current_stage', 'status'
  ];

  const updateFields = [];
  const values = [];
  let paramCount = 1;

  Object.keys(updates).forEach(key => {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    if (allowedFields.includes(snakeKey)) {
      updateFields.push(`${snakeKey} = $${paramCount}`);
      values.push(updates[key]);
      paramCount++;
    }
  });

  if (updateFields.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No valid fields to update'
    });
  }

  values.push(id);

  const updateQuery = `
    UPDATE employees 
    SET ${updateFields.join(', ')}
    WHERE id = $${paramCount}
    RETURNING *
  `;

  const result = await query(updateQuery, values);

  res.json({
    success: true,
    message: 'Employee updated successfully',
    employee: result.rows[0]
  });
});

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (HR only)
const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if employee exists
  const checkResult = await query(
    'SELECT user_id FROM employees WHERE id = $1',
    [id]
  );

  if (checkResult.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  const userId = checkResult.rows[0].user_id;

  // Delete user (cascade will delete employee and related records)
  await query('DELETE FROM users WHERE id = $1', [userId]);

  res.json({
    success: true,
    message: 'Employee deleted successfully'
  });
});

// @desc    Update passport details
// @route   PUT /api/employees/:id/passport
// @access  Private
const updatePassportDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    passportNumber, passportType, dateOfIssue, dateOfExpiry,
    placeOfIssueCountry, placeOfIssueCountryArabic, placeOfIssueCity, placeOfIssueCityArabic,
    dateOfBirth, countryOfBirth, countryOfBirthArabic, placeOfBirthCity, placeOfBirthCityArabic,
    presentNationality, previousNationality
  } = req.body;

  // Check if passport details exist
  const checkResult = await query(
    'SELECT id FROM passport_details WHERE employee_id = $1',
    [id]
  );

  let result;

  if (checkResult.rows.length === 0) {
    // Insert new
    result = await query(
      `INSERT INTO passport_details (
        employee_id, passport_number, passport_type, date_of_issue, date_of_expiry,
        place_of_issue_country, place_of_issue_country_arabic, place_of_issue_city, place_of_issue_city_arabic,
        date_of_birth, country_of_birth, country_of_birth_arabic, place_of_birth_city, place_of_birth_city_arabic,
        present_nationality, previous_nationality
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *`,
      [
        id, passportNumber, passportType, dateOfIssue, dateOfExpiry,
        placeOfIssueCountry, placeOfIssueCountryArabic, placeOfIssueCity, placeOfIssueCityArabic,
        dateOfBirth, countryOfBirth, countryOfBirthArabic, placeOfBirthCity, placeOfBirthCityArabic,
        presentNationality, previousNationality
      ]
    );
  } else {
    // Update existing
    result = await query(
      `UPDATE passport_details SET
        passport_number = $1, passport_type = $2, date_of_issue = $3, date_of_expiry = $4,
        place_of_issue_country = $5, place_of_issue_country_arabic = $6, 
        place_of_issue_city = $7, place_of_issue_city_arabic = $8,
        date_of_birth = $9, country_of_birth = $10, country_of_birth_arabic = $11,
        place_of_birth_city = $12, place_of_birth_city_arabic = $13,
        present_nationality = $14, previous_nationality = $15
      WHERE employee_id = $16
      RETURNING *`,
      [
        passportNumber, passportType, dateOfIssue, dateOfExpiry,
        placeOfIssueCountry, placeOfIssueCountryArabic, placeOfIssueCity, placeOfIssueCityArabic,
        dateOfBirth, countryOfBirth, countryOfBirthArabic, placeOfBirthCity, placeOfBirthCityArabic,
        presentNationality, previousNationality, id
      ]
    );
  }

  res.json({
    success: true,
    message: 'Passport details updated successfully',
    passportDetails: result.rows[0]
  });
});

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updatePassportDetails
};
