const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const patientStatuses = ['Expected', 'Waiting', 'In Consult', 'Seen', 'Cancelled'];
const paymentMethods = ['Card', 'Bank Transfer', 'Cash', 'USSD', 'WhatsApp Pay Link'];
const patientFields = {
  name: z.string().min(2).max(120).optional(),
  firstName: z.string().min(1).max(60).optional(),
  lastName: z.string().min(1).max(60).optional(),
  phone: z.string().regex(/^\+?234[0-9]{10}$/),
  email: z.string().email().max(254).optional().or(z.literal('')),
  doctor: z.string().max(120).optional(),
  time: z.string().max(40).optional(),
  type: z.string().max(80).optional(),
  bill: z.coerce.number().min(0).max(100000000).optional(),
  notes: z.string().max(4000).optional()
};

const login = z.object({
  body: z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) }).strict(),
  query: z.object({}), params: z.object({})
});

const createPatient = z.object({
  body: z.object(patientFields).strict().refine((body) => Boolean(body.name || (body.firstName && body.lastName)), 'Name or first and last name is required'),
  query: z.object({}), params: z.object({})
});
const updatePatient = z.object({
  body: z.object({
    status: z.enum(patientStatuses).optional(),
    notes: z.string().max(4000).optional(),
    doctor: z.string().max(120).optional(),
    time: z.string().max(40).optional(),
    type: z.string().max(80).optional(),
    vitals: z.object({
      bp: z.string().max(30).optional(),
      temp: z.string().max(30).optional(),
      heartRate: z.string().max(30).optional()
    }).strict().optional()
  }).strict().refine((body) => Object.keys(body).length > 0),
  query: z.object({}), params: z.object({ id: objectId })
});
const createDoctor = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    specialty: z.string().max(100).optional(),
    experience: z.string().max(50).optional(),
    hours: z.string().max(100).optional()
  }).strict(),
  query: z.object({}), params: z.object({})
});
const updateDoctor = z.object({
  body: z.object({ available: z.boolean().optional(), specialty: z.string().max(100).optional(), hours: z.string().max(100).optional() }).strict().refine((body) => Object.keys(body).length > 0),
  query: z.object({}), params: z.object({ id: objectId })
});
const payInvoice = z.object({
  body: z.object({ method: z.enum(paymentMethods) }).strict(),
  query: z.object({}), params: z.object({ id: objectId })
});
const movePatient = z.object({
  body: z.object({ status: z.enum(patientStatuses) }).strict(),
  query: z.object({}), params: z.object({ id: objectId })
});
const notes = z.object({
  body: z.object({ notes: z.string().max(2000) }).strict(),
  query: z.object({}), params: z.object({ id: objectId })
});
const registerUser = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email().max(254),
    password: z.string().min(8).max(200).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, 'Password must include uppercase, lowercase and a number'),
    role: z.enum(['admin', 'doctor', 'receptionist', 'nurse']),
    doctorId: objectId.optional()
  }).strict().refine((body) => body.role !== 'doctor' || Boolean(body.doctorId), 'doctorId is required for doctor accounts'),
  query: z.object({}), params: z.object({})
});
const updateRole = z.object({
  body: z.object({
    role: z.enum(['admin', 'doctor', 'receptionist', 'nurse']),
    doctorId: objectId.optional()
  }).strict().refine((body) => body.role !== 'doctor' || Boolean(body.doctorId), 'doctorId is required for doctor accounts'),
  query: z.object({}), params: z.object({ id: objectId })
});
const banUser = z.object({
  body: z.object({ banned: z.boolean(), password: z.string().min(8).max(200) }).strict(),
  query: z.object({}), params: z.object({ id: objectId })
});
const deletePatient = z.object({
  body: z.object({ password: z.string().min(8).max(200) }).strict(),
  query: z.object({}), params: z.object({ id: objectId })
});
const createInvoice = z.object({
  body: z.object({
    patient: objectId.optional(),
    patientId: objectId.optional(),
    patientName: z.string().min(2).max(120),
    patientPhone: z.string().regex(/^\+?234[0-9]{10}$/).optional(),
    service: z.string().min(1).max(100),
    amount: z.number().min(0),
    status: z.enum(['Paid', 'Unpaid', 'Pending']).optional(),
    method: z.enum([...paymentMethods, '']).optional()
  }).strict(),
  query: z.object({}), params: z.object({})
});
const createAppointment = z.object({
  body: z.object({
    patient: objectId,
    doctor: objectId,
    date: z.coerce.date(),
    timeSlot: z.string().min(1).max(20),
    type: z.enum(['Check-up', 'Follow-up', 'Consult', 'Urgent', 'Well-child']),
    status: z.enum(['Scheduled', 'Checked In', 'In Consult', 'Completed', 'Cancelled']).optional(),
    notes: z.string().max(2000).optional()
  }).strict(),
  query: z.object({}), params: z.object({})
});
const sendMessage = z.object({
  body: z.object({   to: z.string().regex(/^\+?234[0-9]{10}$/), message: z.string().min(1).max(4096), name: z.string().max(120).optional() }).strict(),
  query: z.object({}), params: z.object({})
});
const broadcast = z.object({
  body: z.object({
    templateName: z.string().min(1).max(100).regex(/^[a-z0-9_]+$/),
    campaignName: z.string().min(1).max(120),
    recipients: z.array(z.object({ phone: z.string().regex(/^\+?234[0-9]{10}$/), name: z.string().min(1).max(120) }).strict()).min(1).max(500)
  }).strict(),
  query: z.object({}), params: z.object({})
});

module.exports = { objectId, patientStatuses, login, createPatient, updatePatient, movePatient, notes, deletePatient, createDoctor, updateDoctor, createInvoice, createAppointment, payInvoice, sendMessage, broadcast, registerUser, updateRole, banUser };
