const Appointment = require('../models/Appointment');
const { paginationParams, paginated } = require('../utils/pagination');

async function listAppointments(req, res) {
  const { page, limit, skip } = paginationParams(req.query);
  if (req.user.role === 'doctor' && !req.user.doctorId) {
    return res.status(403).json({ error: 'Doctor account is not assigned to a clinician', code: 'ERR_DOCTOR_NOT_ASSIGNED' });
  }
  const filter = req.user.role === 'doctor' ? { doctor: req.user.doctorId } : {};
  const [data, total] = await Promise.all([
    Appointment.find(filter).populate('patient doctor').sort({ date: 1 }).skip(skip).limit(limit).lean(),
    Appointment.countDocuments(filter)
  ]);
  res.json(paginated(data, page, limit, total));
}

async function createAppointment(req, res) {
  const appointment = await Appointment.create(req.body);
  res.status(201).json({ data: appointment });
}

module.exports = { listAppointments, createAppointment };
