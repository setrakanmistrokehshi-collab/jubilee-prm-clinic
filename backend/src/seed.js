require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase } = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Invoice = require('./models/Invoice');
const Message = require('./models/Message');
const { hashPassword } = require('./utils/password');

async function seed() {
  const { SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
  if (!SEED_ADMIN_NAME || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD || SEED_ADMIN_PASSWORD.length < 12) {
    throw new Error('Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and a SEED_ADMIN_PASSWORD of at least 12 characters.');
  }
  await connectDatabase();

  const email = SEED_ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({
      name: SEED_ADMIN_NAME,
      email,
      passwordHash: await hashPassword(SEED_ADMIN_PASSWORD),
      role: 'admin'
    });
    console.log(`Created administrator account for ${email}`);
  } else {
    console.log(`Administrator account ${email} already exists; password left unchanged.`);
  }

  if (process.env.SEED_DEMO_DATA === 'true') {
    if (await Doctor.countDocuments() === 0) {
      await Doctor.insertMany([
        { name: 'Dr. Ahmed Rahman', specialty: 'General Medicine', experience: '8 years', hours: 'Mon – Sat · 9 AM – 5 PM', available: true, visitsCount: 142, rating: 4.9 },
        { name: 'Dr. Jane Okafor', specialty: 'Pediatrics', experience: '6 years', hours: 'Mon – Fri · 9 AM – 4 PM', available: true, visitsCount: 128, rating: 4.8 },
        { name: 'Dr. Mei Lin', specialty: 'Cardiology', experience: '10 years', hours: 'Tue – Sat · 10 AM – 6 PM', available: true, visitsCount: 115, rating: 4.8 },
        { name: 'Dr. Carlos Silva', specialty: 'Dermatology', experience: '7 years', hours: 'Mon – Thu · 9 AM – 3 PM', available: false, visitsCount: 98, rating: 4.7 }
      ]);
    }

    if (await Patient.countDocuments() === 0) {
      const samplePatients = [
        { name: 'Marcus Lee', phone: '2348023456789', doctor: 'Dr. Ahmed Rahman', time: '10:30 AM', type: 'Check-up', bill: 25000, status: 'Expected' },
        { name: 'Sofia Patel', phone: '2348034567890', doctor: 'Dr. Mei Lin', time: '11:00 AM', type: 'Follow-up', bill: 18000, status: 'Expected' },
        { name: 'Amara Okafor', phone: '2348045678901', doctor: 'Dr. Jane Okafor', time: '12:00 PM', type: 'Well-child', bill: 20000, status: 'Expected' },
        { name: 'Adassa Wood', phone: '2348012345678', doctor: 'Dr. Ahmed Rahman', time: '09:45 AM', type: 'Urgent', bill: 45000, status: 'Waiting' },
        { name: 'James Carter', phone: '2348056789012', doctor: 'Dr. Jane Okafor', time: '10:15 AM', type: 'Follow-up', bill: 30000, status: 'Waiting' },
        { name: 'Elena Rossi', phone: '2348098765432', doctor: 'Dr. Mei Lin', time: '10:02 AM', type: 'Consult', bill: 35000, status: 'In Consult' },
        { name: 'David Kim', phone: '2348090123456', doctor: 'Dr. Carlos Silva', time: '09:58 AM', type: 'Consult', bill: 22000, status: 'In Consult' },
        { name: 'Maria Gomez', phone: '2348078901234', doctor: 'Dr. Ahmed Rahman', time: '09:00 AM', type: 'Check-up', bill: 25000, status: 'Seen' },
        { name: 'Tom Harris', phone: '2348089012345', doctor: 'Dr. Jane Okafor', time: '09:20 AM', type: 'Well-child', bill: 20000, status: 'Seen' }
      ];
      const patients = await Patient.insertMany(samplePatients.map((patient) => ({ ...patient, fullName: patient.name })));
      await Invoice.insertMany(patients.map((patient, index) => ({
        invoiceNo: patient.name === 'Adassa Wood' ? 'INV-1042' : patient.name === 'Maria Gomez' ? 'INV-1041' : patient.name === 'James Carter' ? 'INV-1040' : `INV-${1039 - index}`,
        patient: patient._id,
        patientId: patient._id,
        patientName: patient.name,
        patientPhone: patient.toSafeObject().phone,
        service: patient.type,
        amount: patient.bill,
        status: patient.name === 'Maria Gomez' ? 'Paid' : 'Unpaid',
        method: patient.name === 'Maria Gomez' ? 'Card' : ''
      })));
      await Message.insertMany([
        { from: '2348098765432', to: process.env.WHATSAPP_PHONE_ID || 'clinic', name: 'Elena Rossi', text: 'Hi! Is there parking at the new building?', direction: 'in', phone: '2348098765432', status: 'delivered' },
        { from: process.env.WHATSAPP_PHONE_ID || 'clinic', to: '2348098765432', name: 'Elena Rossi', text: 'Yes! Free parking behind the building on Harbor St.', direction: 'out', phone: '2348098765432', status: 'sent' },
        { from: '2348023456789', to: process.env.WHATSAPP_PHONE_ID || 'clinic', name: 'Marcus Lee', text: 'Can I reschedule to Tuesday?', direction: 'in', phone: '2348023456789', status: 'delivered' }
      ]);
    }
    console.log('Demo clinic data seeded where collections were empty.');
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
}).finally(async () => {
  await mongoose.disconnect();
});
