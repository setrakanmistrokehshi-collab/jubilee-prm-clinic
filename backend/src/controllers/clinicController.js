const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Invoice = require('../models/Invoice');
const Message = require('../models/Message');
const Campaign = require('../models/Campaign');
const { paginationParams, paginated } = require('../utils/pagination');
const PDFDocument = require('pdfkit');

async function listPatients(req, res) {
  const filter = { isDeleted: { $ne: true } };
  if (req.user.role === 'doctor') {
    if (!req.user.doctorId) return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
    filter.doctorRef = req.user.doctorId;
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.fullName = { $regex: String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const { page, limit, skip } = paginationParams(req.query);
  const [patients, total] = await Promise.all([
    Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Patient.countDocuments(filter)
  ]);
  res.json(paginated(patients.map((patient) => Patient.hydrate(patient).toSafeObject()), page, limit, total));
}

async function createPatient(req, res) {
  const fullName = `${req.validated.body.firstName || ''} ${req.validated.body.lastName || ''}`.trim() || req.validated.body.name;
  const body = { ...req.validated.body, name: fullName, fullName, createdBy: req.user._id };
  const patient = await Patient.create(body);
  const invoice = await Invoice.create({
    invoiceNo: `NS-${Date.now().toString(36).toUpperCase()}`,
    patient: patient._id,
    patientId: patient._id,
    patientName: body.fullName,
    patientPhone: patient.toSafeObject().phone,
    service: patient.type || 'Consultation',
    amount: patient.bill || 25000
  });
  res.status(201).json({ patient: patient.toSafeObject(), invoice });
}

async function updatePatient(req, res) {
  const allowedFields = req.user.role === 'doctor'
    ? ['notes', 'vitals']
    : req.user.role === 'nurse'
      ? ['vitals']
      : ['status', 'notes', 'doctor', 'time', 'type', 'vitals'];
  const keys = Object.keys(req.validated.body);
  if (keys.some((key) => !allowedFields.includes(key))) {
    return res.status(403).json({ error: 'Role is not allowed to update these patient fields', code: 'ERR_FORBIDDEN' });
  }
  const filter = { _id: req.validated.params.id, isDeleted: { $ne: true } };
  if (req.user.role === 'doctor') {
    if (!req.user.doctorId) return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
    filter.doctorRef = req.user.doctorId;
  }
  const patient = await Patient.findOneAndUpdate(filter, req.validated.body, { new: true, runValidators: true });
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  res.json(patient.toSafeObject());
}

async function getPatient(req, res) {
  const filter = { _id: req.params.id, isDeleted: { $ne: true } };
  if (req.user.role === 'doctor') {
    if (!req.user.doctorId) return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
    filter.doctorRef = req.user.doctorId;
  }
  const patient = await Patient.findOne(filter);
  if (!patient) return res.status(404).json({ error: 'Patient not found', code: 'ERR_NOT_FOUND' });
  res.json({ data: patient.toSafeObject() });
}

async function movePatient(req, res) {
  const { status } = req.body;
  const allowed = ['Expected', 'Waiting', 'In Consult', 'Seen', 'Cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid patient status' });
  const patient = await Patient.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!patient) return res.status(404).json({ error: 'Patient not found' });
  res.json(patient.toSafeObject());
}

async function listDoctors(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  const filter = {};
  const [data, total] = await Promise.all([Doctor.find(filter).sort({ visitsCount: -1 }).skip(skip).limit(limit).lean(), Doctor.countDocuments(filter)]);
  res.json(paginated(data, page, limit, total));
}

async function createDoctor(req, res) {
  res.status(201).json(await Doctor.create(req.validated.body));
}

async function updateDoctor(req, res) {
  const doctor = await Doctor.findByIdAndUpdate(req.validated.params.id, req.validated.body, { new: true, runValidators: true });
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
  res.json(doctor);
}

async function deleteDoctor(req, res) {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found', code: 'ERR_NOT_FOUND' });
  res.status(204).end();
}

async function listInvoices(req, res) {
  const filter = req.query.status ? { status: req.query.status } : {};
  const { page, limit, skip } = paginationParams(req.query);
  const [data, total] = await Promise.all([Invoice.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Invoice.countDocuments(filter)]);
  res.json(paginated(data, page, limit, total));
}

async function createInvoice(req, res) {
  const invoice = await Invoice.create(req.validated.body);
  res.status(201).json({ data: invoice });
}

async function payInvoice(req, res) {
  const invoice = await Invoice.findByIdAndUpdate(req.validated.params.id, {
    status: 'Paid',
    method: req.validated.body.method
  }, { new: true, runValidators: true });
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json({ invoice });
}

async function invoiceReceipt(req, res) {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found', code: 'ERR_NOT_FOUND' });
  res.type('application/pdf').attachment(`receipt-${invoice.invoiceNo}.pdf`);
  const pdf = new PDFDocument({ margin: 50 });
  pdf.pipe(res);
  pdf.fontSize(18).text('Jubilee Clinic PRM - Payment Receipt');
  pdf.moveDown().fontSize(12).text(`Invoice: ${invoice.invoiceNo}`).text(`Patient: ${invoice.patientName}`).text(`Amount: NGN ${invoice.amount}`).text(`Status: ${invoice.status}`).text(`Method: ${invoice.method || 'N/A'}`);
  pdf.end();
}

async function softDeletePatient(req, res) {
  const patient = await Patient.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  if (!patient) return res.status(404).json({ error: 'Patient not found', code: 'ERR_NOT_FOUND' });
  res.status(204).end();
}

async function listMessages(req, res) {
  const filter = req.query.phone ? { phone: req.query.phone } : {};
  const { page, limit, skip } = paginationParams(req.query);
  const [data, total] = await Promise.all([Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Message.countDocuments(filter)]);
  res.json(paginated(data.reverse(), page, limit, total));
}

async function getConversation(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  const filter = { phone: req.params.phone };
  const [data, total] = await Promise.all([
    Message.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit).lean(),
    Message.countDocuments(filter)
  ]);
  res.json(paginated(data, page, limit, total));
}

async function listCampaigns(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  const [data, total] = await Promise.all([Campaign.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Campaign.countDocuments()]);
  res.json(paginated(data, page, limit, total));
}

async function getStats(req, res) {
  const [totalPatients, todayPatients, unpaid, paid, activeDoctors, totalDoctors] = await Promise.all([
    Patient.countDocuments(),
    Patient.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
    Invoice.find({ status: { $in: ['Unpaid', 'Pending'] } }, 'amount').lean(),
    Invoice.find({ status: 'Paid' }, 'amount').lean(),
    Doctor.countDocuments({ available: true }),
    Doctor.countDocuments()
  ]);
  res.json({
    totalPatients,
    todayPatients,
    unpaidCount: unpaid.length,
    unpaidTotal: unpaid.reduce((sum, invoice) => sum + invoice.amount, 0),
    totalRevenue: paid.reduce((sum, invoice) => sum + invoice.amount, 0),
    activeDoctors,
    totalDoctors
  });
}

async function search(req, res) {
  const term = String(req.query.q || '').trim().slice(0, 100);
  if (!term) return res.json({ patients: [], doctors: [], invoices: [] });
  const expression = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const [patients, doctors, invoices] = await Promise.all([
    Patient.find({ fullName: expression, isDeleted: { $ne: true } }).limit(10).lean(),
    Doctor.find({ name: expression }).limit(5).lean(),
    Invoice.find({ patientName: expression }).limit(5).lean()
  ]);
  res.json({ patients: patients.map((patient) => Patient.hydrate(patient).toSafeObject()), doctors, invoices });
}

async function exportReport(req, res) {
  const report = String(req.query.report || 'patients');
  const records = report === 'invoices'
    ? await Invoice.find().sort({ createdAt: -1 }).limit(5000).lean()
    : await Patient.find().sort({ createdAt: -1 }).limit(5000).lean();
  const columns = records.length ? Object.keys(records[0]).filter((key) => key !== '__v') : [];
  const quote = (value) => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`;
  const csv = [columns.map(quote).join(','), ...records.map((record) => columns.map((key) => quote(typeof record[key] === 'object' && record[key] !== null ? JSON.stringify(record[key]) : record[key])).join(','))].join('\r\n');
  res.type('text/csv').attachment(`jubilee-${report}-${new Date().toISOString().slice(0, 10)}.csv`).send(csv);
}

module.exports = {
  listPatients, createPatient, getPatient, updatePatient, softDeletePatient, movePatient, listDoctors, createDoctor,
  updateDoctor, deleteDoctor, listInvoices, createInvoice, payInvoice, invoiceReceipt, listMessages, getConversation, listCampaigns,
  getStats, search, exportReport
};
