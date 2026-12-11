const { app } = require('../backend/src/server');
const { connectDatabase } = require('../backend/src/config/db');

module.exports = async (req, res) => {
  await connectDatabase();
  return app(req, res);
};
