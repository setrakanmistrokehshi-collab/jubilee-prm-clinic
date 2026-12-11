const clinic = require('./clinicController');
module.exports = {
  listDoctors: clinic.listDoctors,
  createDoctor: clinic.createDoctor,
  updateDoctor: clinic.updateDoctor,
  deleteDoctor: clinic.deleteDoctor
};
