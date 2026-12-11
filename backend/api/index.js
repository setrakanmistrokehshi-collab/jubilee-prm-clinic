const { app } = require('../src/server');
const { connectDatabase } = require('../src/config/db');

module.exports = async (req, res) => {
  await connectDatabase();
  return app(req, res);
};
