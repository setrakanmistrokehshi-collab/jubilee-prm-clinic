const express = require('express');
const clinic = require('../controllers/invoicesController');
const asyncHandler = require('../middleware/asyncHandler');
const { validate } = require('../middleware/validate');
const schemas = require('../utils/schemas');
const audit = require('../middleware/audit');
const { allowRoles, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);
router.get('/', allowRoles('admin', 'receptionist'), asyncHandler(clinic.listInvoices));
router.post('/', allowRoles('admin', 'receptionist'), validate(schemas.createInvoice), asyncHandler(clinic.createInvoice));
router.post('/:id/pay', allowRoles('admin', 'receptionist'), validate(schemas.payInvoice), audit('INVOICE_PAID', 'Invoice'), asyncHandler(clinic.payInvoice));
router.get('/:id/receipt', allowRoles('admin', 'receptionist'), asyncHandler(clinic.invoiceReceipt));
module.exports = router;
