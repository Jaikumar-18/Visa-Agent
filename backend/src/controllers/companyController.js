const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all active companies
// @route   GET /api/companies
// @access  Private (HR only)
const getAllCompanies = asyncHandler(async (req, res) => {
  const result = await query(`
    SELECT * FROM companies 
    WHERE is_active = true 
    ORDER BY company_name ASC
  `);

  res.json({
    success: true,
    count: result.rows.length,
    companies: result.rows
  });
});

// @desc    Get company by ID
// @route   GET /api/companies/:id
// @access  Private (HR only)
const getCompanyById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM companies WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Company not found'
    });
  }

  res.json({
    success: true,
    company: result.rows[0]
  });
});

// @desc    Create new company
// @route   POST /api/companies
// @access  Private (HR only)
const createCompany = asyncHandler(async (req, res) => {
  const {
    companyName,
    establishmentCardNumber,
    laborContractNumber,
    tradeLicenseNumber,
    companyEmail,
    companyPhone,
    companyAddress,
    poBox,
    city,
    emirate
  } = req.body;

  // Validation
  if (!companyName || !establishmentCardNumber || !laborContractNumber) {
    return res.status(400).json({
      success: false,
      message: 'Please provide company name, establishment card number, and labor contract number'
    });
  }

  const result = await query(
    `INSERT INTO companies (
      company_name, establishment_card_number, labor_contract_number,
      trade_license_number, company_email, company_phone, company_address,
      po_box, city, emirate
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *`,
    [
      companyName, establishmentCardNumber, laborContractNumber,
      tradeLicenseNumber, companyEmail, companyPhone, companyAddress,
      poBox, city, emirate
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Company created successfully',
    company: result.rows[0]
  });
});

// @desc    Update company
// @route   PUT /api/companies/:id
// @access  Private (HR only)
const updateCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    companyName,
    establishmentCardNumber,
    laborContractNumber,
    tradeLicenseNumber,
    companyEmail,
    companyPhone,
    companyAddress,
    poBox,
    city,
    emirate,
    isActive
  } = req.body;

  const result = await query(
    `UPDATE companies SET
      company_name = COALESCE($1, company_name),
      establishment_card_number = COALESCE($2, establishment_card_number),
      labor_contract_number = COALESCE($3, labor_contract_number),
      trade_license_number = COALESCE($4, trade_license_number),
      company_email = COALESCE($5, company_email),
      company_phone = COALESCE($6, company_phone),
      company_address = COALESCE($7, company_address),
      po_box = COALESCE($8, po_box),
      city = COALESCE($9, city),
      emirate = COALESCE($10, emirate),
      is_active = COALESCE($11, is_active)
    WHERE id = $12
    RETURNING *`,
    [
      companyName, establishmentCardNumber, laborContractNumber,
      tradeLicenseNumber, companyEmail, companyPhone, companyAddress,
      poBox, city, emirate, isActive, id
    ]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Company not found'
    });
  }

  res.json({
    success: true,
    message: 'Company updated successfully',
    company: result.rows[0]
  });
});

// @desc    Delete company (soft delete)
// @route   DELETE /api/companies/:id
// @access  Private (HR only)
const deleteCompany = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await query(
    'UPDATE companies SET is_active = false WHERE id = $1 RETURNING *',
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Company not found'
    });
  }

  res.json({
    success: true,
    message: 'Company deactivated successfully'
  });
});

module.exports = {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany
};
