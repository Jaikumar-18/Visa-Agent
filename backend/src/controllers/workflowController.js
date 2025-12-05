const { query, transaction } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendNotificationEmail } = require('../services/emailService');

// Helper function to send notification with email
const sendNotificationWithEmail = async (employeeId, message, type = 'info') => {
  // Insert notification in database
  await query(
    `INSERT INTO notifications (employee_id, message, type)
     VALUES ($1, $2, $3)`,
    [employeeId, message, type]
  );

  // Get employee email
  const empResult = await query(
    'SELECT email, first_name, last_name FROM employees WHERE id = $1',
    [employeeId]
  );

  if (empResult.rows.length > 0) {
    const employee = empResult.rows[0];
    try {
      await sendNotificationEmail(
        employee.email,
        'Visa Portal Notification',
        `<p>Hello ${employee.first_name} ${employee.last_name},</p><p>${message}</p>`
      );
      console.log(`✅ Email notification sent to ${employee.email}`);
    } catch (error) {
      console.error(`⚠️ Failed to send email to ${employee.email}:`, error.message);
      // Don't fail the request if email fails
    }
  }
};

// Helper function to send HR notification with email (only to HR who created the employee)
const sendHRNotificationWithEmail = async (employeeId, message, type = 'info') => {
  // Insert notification in database
  await query(
    `INSERT INTO hr_notifications (employee_id, message, type)
     VALUES ($1, $2, $3)`,
    [employeeId, message, type]
  );

  // Get the HR user who created this employee
  const hrResult = await query(
    `SELECT u.email, u.name 
     FROM users u
     INNER JOIN employees e ON e.created_by = u.id
     WHERE e.id = $1 AND u.role = 'hr' AND u.is_active = true`,
    [employeeId]
  );

  // Send email only to the HR who created this employee
  if (hrResult.rows.length > 0) {
    const hr = hrResult.rows[0];
    try {
      await sendNotificationEmail(
        hr.email,
        'Visa Portal - HR Notification',
        `<p>Hello ${hr.name},</p><p>${message}</p>`
      );
      console.log(`✅ Email notification sent to HR: ${hr.email}`);
    } catch (error) {
      console.error(`⚠️ Failed to send email to HR ${hr.email}:`, error.message);
      // Don't fail the request if email fails
    }
  } else {
    console.log(`⚠️ No HR found for employee ${employeeId}`);
  }
};

// ==================== PRE-ARRIVAL STAGE ====================

// @desc    Submit documents (Employee)
// @route   POST /api/workflow/pre-arrival/documents
// @access  Private (Employee)
const submitDocuments = asyncHandler(async (req, res) => {
  const { employeeId } = req.body;

  await query(
    `UPDATE pre_arrival_stage 
     SET documents_uploaded = true, documents_uploaded_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [employeeId]
  );

  await query(
    `UPDATE employees SET status = 'pending-review' WHERE id = $1`,
    [employeeId]
  );

  // Notify HR with email
  const empResult = await query(
    'SELECT first_name, last_name, job_title FROM employees WHERE id = $1',
    [employeeId]
  );
  const emp = empResult.rows[0];

  await sendHRNotificationWithEmail(
    employeeId,
    `${emp.first_name} ${emp.last_name} (${emp.job_title}) has uploaded documents for review.`,
    'info'
  );

  res.json({
    success: true,
    message: 'Documents submitted successfully'
  });
});

// @desc    Review documents (HR)
// @route   PUT /api/workflow/pre-arrival/review/:id
// @access  Private (HR only)
const reviewDocuments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { approved } = req.body;

  await query(
    `UPDATE pre_arrival_stage 
     SET hr_reviewed = true, hr_reviewed_at = CURRENT_TIMESTAMP, hr_reviewed_by = $1
     WHERE employee_id = $2`,
    [req.user.id, id]
  );

  const status = approved ? 'approved' : 'rejected';
  await query(`UPDATE employees SET status = $1 WHERE id = $2`, [status, id]);

  // Notify employee with email
  const message = approved
    ? 'Your documents have been approved by HR.'
    : 'Some documents need to be re-uploaded. Please check and upload again.';

  await sendNotificationWithEmail(id, message, approved ? 'success' : 'warning');

  res.json({
    success: true,
    message: 'Documents reviewed successfully'
  });
});

// @desc    Submit DISO portal info (HR)
// @route   POST /api/workflow/pre-arrival/diso/:id
// @access  Private (HR only)
const submitDISOInfo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const disoData = req.body;

  // Upsert DISO info
  const checkResult = await query(
    'SELECT id FROM diso_portal_info WHERE employee_id = $1',
    [id]
  );

  if (checkResult.rows.length === 0) {
    await query(
      `INSERT INTO diso_portal_info (
        employee_id, company_name, establishment_card_number, labor_contract_number,
        basic_salary, housing_allowance, transport_allowance, other_allowances,
        accommodation_type, accommodation_address, insurance_provider,
        insurance_policy_number, insurance_expiry_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        id, disoData.companyName, disoData.establishmentCardNumber, disoData.laborContractNumber,
        disoData.basicSalary, disoData.housingAllowance, disoData.transportAllowance, disoData.otherAllowances,
        disoData.accommodationType, disoData.accommodationAddress, disoData.insuranceProvider,
        disoData.insurancePolicyNumber, disoData.insuranceExpiryDate
      ]
    );
  }

  await query(
    `UPDATE pre_arrival_stage 
     SET diso_info_completed = true, diso_info_completed_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  res.json({
    success: true,
    message: 'DISO information saved successfully'
  });
});

// @desc    Generate entry permit (HR)
// @route   POST /api/workflow/pre-arrival/entry-permit/:id
// @access  Private (HR only)
const generateEntryPermit = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE pre_arrival_stage 
     SET entry_permit_generated = true, entry_permit_downloaded_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  // Notify employee with email
  await sendNotificationWithEmail(id, 'Your entry permit is ready for download!', 'success');

  res.json({
    success: true,
    message: 'Entry permit generated successfully'
  });
});

// ==================== IN-COUNTRY STAGE ====================

// @desc    Update arrival (Employee)
// @route   POST /api/workflow/in-country/arrival/:id
// @access  Private (Employee)
const updateArrival = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const arrivalData = req.body;

  // Upsert arrival details
  const checkResult = await query(
    'SELECT id FROM arrival_details WHERE employee_id = $1',
    [id]
  );

  if (checkResult.rows.length === 0) {
    await query(
      `INSERT INTO arrival_details (
        employee_id, arrival_date, port_of_entry, flight_number,
        current_location, hotel_name, contact_number_uae
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        id, arrivalData.arrivalDate, arrivalData.portOfEntry, arrivalData.flightNumber,
        arrivalData.currentLocation, arrivalData.hotelName, arrivalData.contactNumberUAE
      ]
    );
  }

  await query(
    `UPDATE in_country_stage 
     SET arrival_updated = true, arrival_date = $1, arrival_updated_at = CURRENT_TIMESTAMP
     WHERE employee_id = $2`,
    [arrivalData.arrivalDate, id]
  );

  await query(
    `UPDATE employees SET current_stage = 'in-country', status = 'arrived' WHERE id = $1`,
    [id]
  );

  // Notify HR with email
  const empResult = await query(
    'SELECT first_name, last_name, job_title FROM employees WHERE id = $1',
    [id]
  );
  const emp = empResult.rows[0];

  await sendHRNotificationWithEmail(
    id,
    `${emp.first_name} ${emp.last_name} (${emp.job_title}) has arrived in UAE. Medical appointment needs to be scheduled.`,
    'info'
  );

  res.json({
    success: true,
    message: 'Arrival information updated successfully'
  });
});

// @desc    Book medical appointment (HR)
// @route   POST /api/workflow/in-country/medical/:id
// @access  Private (HR only)
const bookMedicalAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { center, location, appointmentDate, appointmentTime, notes } = req.body;

  await query(
    `INSERT INTO medical_appointments (
      employee_id, center, location, appointment_date, appointment_time, notes, status, booked_by
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, center, location, appointmentDate, appointmentTime, notes, 'scheduled', req.user.id]
  );

  // Update in_country_stage to mark medical appointment as scheduled
  await query(
    `UPDATE in_country_stage 
     SET medical_appointment_scheduled = true
     WHERE employee_id = $1`,
    [id]
  );

  // Notify employee with email
  await sendNotificationWithEmail(
    id,
    `Medical appointment scheduled at ${center} on ${appointmentDate} at ${appointmentTime}`,
    'info'
  );

  res.json({
    success: true,
    message: 'Medical appointment booked successfully'
  });
});

// @desc    Upload medical certificate (Employee)
// @route   POST /api/workflow/in-country/medical-cert/:id
// @access  Private (Employee)
const uploadMedicalCertificate = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE in_country_stage 
     SET medical_certificate_uploaded = true, medical_certificate_uploaded_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  // Update medical appointment status
  await query(
    `UPDATE medical_appointments 
     SET status = 'completed', completed_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1 AND status = 'scheduled'`,
    [id]
  );

  // Notify HR with email
  const empResult = await query(
    'SELECT first_name, last_name, job_title FROM employees WHERE id = $1',
    [id]
  );
  const emp = empResult.rows[0];

  await sendHRNotificationWithEmail(
    id,
    `${emp.first_name} ${emp.last_name} (${emp.job_title}) has uploaded medical certificate.`,
    'success'
  );

  res.json({
    success: true,
    message: 'Medical certificate uploaded successfully'
  });
});

// @desc    Confirm biometric (Employee)
// @route   POST /api/workflow/in-country/biometric/:id
// @access  Private (Employee)
const confirmBiometric = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { submissionDate, location, referenceNumber } = req.body;

  // Insert biometric details
  await query(
    `INSERT INTO biometric_details (employee_id, submission_date, location, reference_number)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (employee_id) DO UPDATE 
     SET submission_date = $2, location = $3, reference_number = $4`,
    [id, submissionDate, location, referenceNumber]
  );

  await query(
    `UPDATE in_country_stage 
     SET biometric_confirmed = true, biometric_confirmed_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  // Notify HR with email
  const empResult = await query(
    'SELECT first_name, last_name, job_title FROM employees WHERE id = $1',
    [id]
  );
  const emp = empResult.rows[0];

  await sendHRNotificationWithEmail(
    id,
    `${emp.first_name} ${emp.last_name} (${emp.job_title}) has confirmed biometric submission. Ready for residence visa processing.`,
    'success'
  );

  res.json({
    success: true,
    message: 'Biometric confirmation submitted successfully'
  });
});

// @desc    Submit residence visa (HR)
// @route   POST /api/workflow/in-country/visa/:id
// @access  Private (HR only)
const submitResidenceVisa = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE in_country_stage 
     SET residence_visa_submitted = true, residence_visa_submitted_at = CURRENT_TIMESTAMP, residence_visa_status = 'processing'
     WHERE employee_id = $1`,
    [id]
  );

  // Notify employee with email
  await sendNotificationWithEmail(
    id,
    'Your Residence Visa and Emirates ID application has been submitted. Processing in progress.',
    'info'
  );

  res.json({
    success: true,
    message: 'Residence visa application submitted successfully'
  });
});

// ==================== FINALIZATION STAGE ====================

// @desc    Initiate contract (HR)
// @route   POST /api/workflow/finalization/contract/:id
// @access  Private (HR only)
const initiateContract = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contractData = req.body;

  // Get employee details
  const empResult = await query(
    'SELECT first_name, last_name, job_title, department, salary FROM employees WHERE id = $1',
    [id]
  );
  const emp = empResult.rows[0];

  // Create contract
  await query(
    `INSERT INTO employment_contracts (
      employee_id, employee_name, job_title, department, salary,
      contract_type, duration, probation_period, notice_period,
      working_hours, annual_leave, benefits, additional_terms, status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [
      id, `${emp.first_name} ${emp.last_name}`, emp.job_title, emp.department, emp.salary,
      contractData.contractType, contractData.duration, contractData.probationPeriod, contractData.noticePeriod,
      contractData.workingHours, contractData.annualLeave, contractData.benefits, contractData.additionalTerms, 'pending-signature'
    ]
  );

  await query(
    `UPDATE finalization_stage 
     SET contract_initiated = true, contract_initiated_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  await query(
    `UPDATE employees SET current_stage = 'finalization' WHERE id = $1`,
    [id]
  );

  // Notify employee with email
  await sendNotificationWithEmail(
    id,
    'Your employment contract is ready for review and signature.',
    'info'
  );

  res.json({
    success: true,
    message: 'Contract initiated successfully'
  });
});

// @desc    Sign contract (Employee)
// @route   PUT /api/workflow/finalization/sign/:id
// @access  Private (Employee)
const signContract = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE employment_contracts 
     SET status = 'signed', signed_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1 AND status = 'pending-signature'`,
    [id]
  );

  await query(
    `UPDATE finalization_stage 
     SET contract_signed = true, contract_signed_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  // Notify HR with email
  const empResult = await query(
    'SELECT first_name, last_name, job_title FROM employees WHERE id = $1',
    [id]
  );
  const emp = empResult.rows[0];

  await sendHRNotificationWithEmail(
    id,
    `${emp.first_name} ${emp.last_name} (${emp.job_title}) has signed the employment contract. Ready for MOHRE submission.`,
    'success'
  );

  res.json({
    success: true,
    message: 'Contract signed successfully'
  });
});

// @desc    Submit to MOHRE (HR)
// @route   POST /api/workflow/finalization/mohre/:id
// @access  Private (HR only)
const submitToMOHRE = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE finalization_stage 
     SET mohre_submitted = true, mohre_submitted_at = CURRENT_TIMESTAMP, mohre_status = 'processing'
     WHERE employee_id = $1`,
    [id]
  );

  // Simulate MOHRE approval (in real app, this would be updated later)
  setTimeout(async () => {
    await query(
      `UPDATE finalization_stage 
       SET mohre_approved = true, mohre_approved_at = CURRENT_TIMESTAMP, mohre_status = 'approved'
       WHERE employee_id = $1`,
      [id]
    );

    await sendNotificationWithEmail(
      id,
      'Your contract has been approved by MOHRE. Visa application will proceed.',
      'success'
    );
  }, 3000);

  res.json({
    success: true,
    message: 'Contract submitted to MOHRE successfully'
  });
});

// @desc    Apply for visa (HR)
// @route   POST /api/workflow/finalization/visa-app/:id
// @access  Private (HR only)
const applyForVisa = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE finalization_stage 
     SET visa_application_submitted = true, visa_application_submitted_at = CURRENT_TIMESTAMP, visa_status = 'submitted'
     WHERE employee_id = $1`,
    [id]
  );

  // Simulate visa approval
  setTimeout(async () => {
    await query(
      `UPDATE finalization_stage 
       SET visa_received = true, visa_received_at = CURRENT_TIMESTAMP, 
           visa_status = 'approved', emirates_id_received = true
       WHERE employee_id = $1`,
      [id]
    );

    await sendNotificationWithEmail(
      id,
      'Your residence visa and Emirates ID are ready! Please upload the stamped visa page.',
      'success'
    );
  }, 3000);

  res.json({
    success: true,
    message: 'Visa application submitted successfully'
  });
});

// @desc    Upload stamped visa (Employee)
// @route   POST /api/workflow/finalization/stamped/:id
// @access  Private (Employee)
const uploadStampedVisa = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE finalization_stage 
     SET stamped_visa_uploaded = true, stamped_visa_uploaded_at = CURRENT_TIMESTAMP
     WHERE employee_id = $1`,
    [id]
  );

  await query(
    `UPDATE employees SET current_stage = 'completed', status = 'completed' WHERE id = $1`,
    [id]
  );

  // Notify employee with email
  await sendNotificationWithEmail(
    id,
    'Congratulations! Your visa process is complete. Welcome to UAE!',
    'success'
  );

  res.json({
    success: true,
    message: 'Process completed successfully!'
  });
});

module.exports = {
  submitDocuments,
  reviewDocuments,
  submitDISOInfo,
  generateEntryPermit,
  updateArrival,
  bookMedicalAppointment,
  uploadMedicalCertificate,
  confirmBiometric,
  submitResidenceVisa,
  initiateContract,
  signContract,
  submitToMOHRE,
  applyForVisa,
  uploadStampedVisa
};
