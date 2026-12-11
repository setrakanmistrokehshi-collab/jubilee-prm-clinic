const PDFDocument = require('pdfkit');
const Invoice = require('../models/Invoice');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

function rangeFilter(range) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (range === 'month' ? 30 : 7));
  return { createdAt: { $gte: start } };
}

async function getReports(req, res) {
  const filter = rangeFilter(req.query.range);
  const patientFilter = req.user.role === 'doctor'
    ? { ...filter, doctorRef: req.user.doctorId, isDeleted: { $ne: true } }
    : { ...filter, isDeleted: { $ne: true } };
  const appointmentFilter = req.user.role === 'doctor'
    ? { ...filter, doctor: req.user.doctorId }
    : filter;
  if (req.user.role === 'doctor' && !req.user.doctorId) {
    return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
  }
  const [revenue, appointments, newPatients] = await Promise.all([
    Invoice.aggregate([
      { $match: req.user.role === 'doctor' ? { ...filter, status: 'Paid', patient: { $in: await Patient.distinct('_id', patientFilter) } } : { ...filter, status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Appointment.countDocuments(appointmentFilter),
    Patient.countDocuments(patientFilter)
  ]);
  res.json({ revenue: revenue[0]?.total || 0, appointments, newPatients, noShows: 0 });
}

async function exportReports(req, res) {
  const type = req.query.type === 'excel' ? 'excel' : 'pdf';
  const filter = req.user.role === 'doctor'
    ? { patient: { $in: await Patient.distinct('_id', { doctorRef: req.user.doctorId, isDeleted: { $ne: true } }) } }
    : {};
  if (req.user.role === 'doctor' && !req.user.doctorId) {
    return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
  }
  const records = await Invoice.find(filter).sort({ createdAt: -1 }).limit(5000).lean();
  if (type === 'excel') {
    const escapeXml = (value) => String(value ?? '').replace(/[<>&'"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character]);
    const headers = ['Invoice', 'Patient', 'Service', 'Amount', 'Status'];
    const rows = records.map((record) => [record.invoiceNo, record.patientName, record.service, record.amount, record.status]);
    const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Invoices"><Table><Row>${headers.map((header) => `<Cell><Data ss:Type="String">${escapeXml(header)}</Data></Cell>`).join('')}</Row>${rows.map((row) => `<Row>${row.map((value) => `<Cell><Data ss:Type="${typeof value === 'number' ? 'Number' : 'String'}">${escapeXml(value)}</Data></Cell>`).join('')}</Row>`).join('')}</Table></Worksheet></Workbook>`;
    res.type('application/vnd.ms-excel').attachment('jubilee-invoices.xls').send(xml);
    return;
  }
  res.type('application/pdf').attachment('jubilee-invoices.pdf');
  const pdf = new PDFDocument({ margin: 50 });
  pdf.pipe(res);
  pdf.fontSize(18).text('Jubilee Clinic PRM - Invoices');
  pdf.moveDown();
  records.forEach((record) => pdf.fontSize(10).text(`${record.invoiceNo} | ${record.patientName} | ${record.service} | NGN ${record.amount} | ${record.status}`));
  pdf.end();
}

module.exports = { getReports, exportReports };
