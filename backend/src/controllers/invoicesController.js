const clinic = require('./clinicController');
module.exports = {
  listInvoices: clinic.listInvoices,
  createInvoice: clinic.createInvoice,
  payInvoice: clinic.payInvoice,
  invoiceReceipt: clinic.invoiceReceipt
};
