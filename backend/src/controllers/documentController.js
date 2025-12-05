const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const path = require('path');
const fs = require('fs');

// @desc    Upload document
// @route   POST /api/documents/upload
// @access  Private
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }

  const { employeeId, documentType } = req.body;

  if (!employeeId || !documentType) {
    // Delete uploaded file if validation fails
    fs.unlinkSync(req.file.path);
    return res.status(400).json({
      success: false,
      message: 'Employee ID and document type are required'
    });
  }

  // Check if employee exists
  const empCheck = await query(
    'SELECT id FROM employees WHERE id = $1',
    [employeeId]
  );

  if (empCheck.rows.length === 0) {
    fs.unlinkSync(req.file.path);
    return res.status(404).json({
      success: false,
      message: 'Employee not found'
    });
  }

  // Auto-approve workflow documents (they don't need HR review)
  const workflowDocuments = [
    'medical_certificate',
    'medical_report', 
    'biometric_receipt',
    'stamped_visa',
    'entry_permit'
  ];
  
  const status = workflowDocuments.includes(documentType) ? 'approved' : 'pending';

  // Save document metadata to database
  const result = await query(
    `INSERT INTO documents (
      employee_id, document_type, file_name, file_path, file_size, mime_type, status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      employeeId,
      documentType,
      req.file.originalname,
      req.file.path,
      req.file.size,
      req.file.mimetype,
      status
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Document uploaded successfully',
    document: result.rows[0]
  });
});

// @desc    Get document by ID
// @route   GET /api/documents/:id
// @access  Private
const getDocument = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM documents WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Document not found'
    });
  }

  const document = result.rows[0];

  // Check if file exists
  if (!fs.existsSync(document.file_path)) {
    return res.status(404).json({
      success: false,
      message: 'File not found on server'
    });
  }

  // Send file
  res.sendFile(path.resolve(document.file_path));
});

// @desc    Get all documents for an employee
// @route   GET /api/documents/employee/:employeeId
// @access  Private
const getEmployeeDocuments = asyncHandler(async (req, res) => {
  const { employeeId } = req.params;

  const result = await query(
    `SELECT d.*, u.name as reviewed_by_name
     FROM documents d
     LEFT JOIN users u ON d.reviewed_by = u.id
     WHERE d.employee_id = $1
     ORDER BY d.uploaded_at DESC`,
    [employeeId]
  );

  res.json({
    success: true,
    count: result.rows.length,
    documents: result.rows
  });
});

// @desc    Review document (HR only)
// @route   PUT /api/documents/:id/review
// @access  Private (HR only)
const reviewDocument = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, comment } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Valid status (approved/rejected) is required'
    });
  }

  const result = await query(
    `UPDATE documents 
     SET status = $1, comment = $2, reviewed_at = CURRENT_TIMESTAMP, reviewed_by = $3
     WHERE id = $4
     RETURNING *`,
    [status, comment || null, req.user.id, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Document not found'
    });
  }

  // Create notification for employee
  const document = result.rows[0];
  const notificationMessage = status === 'approved'
    ? `Your ${document.document_type} document has been approved by HR.`
    : `Your ${document.document_type} document needs to be re-uploaded. ${comment || ''}`;

  await query(
    `INSERT INTO notifications (employee_id, message, type)
     VALUES ($1, $2, $3)`,
    [document.employee_id, notificationMessage, status === 'approved' ? 'success' : 'warning']
  );

  res.json({
    success: true,
    message: 'Document reviewed successfully',
    document: result.rows[0]
  });
});

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
const deleteDocument = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM documents WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Document not found'
    });
  }

  const document = result.rows[0];

  // Delete file from filesystem
  if (fs.existsSync(document.file_path)) {
    fs.unlinkSync(document.file_path);
  }

  // Delete from database
  await query('DELETE FROM documents WHERE id = $1', [id]);

  res.json({
    success: true,
    message: 'Document deleted successfully'
  });
});

module.exports = {
  uploadDocument,
  getDocument,
  getEmployeeDocuments,
  reviewDocument,
  deleteDocument
};
