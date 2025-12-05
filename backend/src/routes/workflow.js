const express = require('express');
const router = express.Router();
const { authenticate, isHR, canAccessEmployee } = require('../middleware/auth');
const {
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
} = require('../controllers/workflowController');

// Pre-Arrival Workflow
router.post('/pre-arrival/documents', authenticate, submitDocuments);
router.put('/pre-arrival/review/:id', authenticate, isHR, reviewDocuments);
router.post('/pre-arrival/diso/:id', authenticate, isHR, submitDISOInfo);
router.post('/pre-arrival/entry-permit/:id', authenticate, canAccessEmployee, generateEntryPermit);

// In-Country Workflow
router.post('/in-country/arrival/:id', authenticate, canAccessEmployee, updateArrival);
router.post('/in-country/medical/:id', authenticate, isHR, bookMedicalAppointment);
router.post('/in-country/medical-cert/:id', authenticate, canAccessEmployee, uploadMedicalCertificate);
router.post('/in-country/biometric/:id', authenticate, canAccessEmployee, confirmBiometric);
router.post('/in-country/visa/:id', authenticate, isHR, submitResidenceVisa);

// Finalization Workflow
router.post('/finalization/contract/:id', authenticate, isHR, initiateContract);
router.put('/finalization/sign/:id', authenticate, canAccessEmployee, signContract);
router.post('/finalization/mohre/:id', authenticate, isHR, submitToMOHRE);
router.post('/finalization/visa-app/:id', authenticate, isHR, applyForVisa);
router.post('/finalization/stamped/:id', authenticate, canAccessEmployee, uploadStampedVisa);

module.exports = router;
