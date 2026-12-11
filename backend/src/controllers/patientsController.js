const clinic = require('./clinicController');
module.exports = {
  listPatients: clinic.listPatients,
  createPatient: clinic.createPatient,
  getPatient: clinic.getPatient,
  updatePatient: clinic.updatePatient,
  movePatient: clinic.movePatient,
  softDeletePatient: clinic.softDeletePatient
};
