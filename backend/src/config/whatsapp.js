const axios = require('axios');

function whatsappClient() {
  if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_ID) {
    throw new Error('WhatsApp credentials are not configured');
  }
  return axios.create({
    baseURL: `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}`,
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` },
    timeout: 10000
  });
}

module.exports = { whatsappClient };
