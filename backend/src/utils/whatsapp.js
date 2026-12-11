const axios = require('axios');

const endpoint = () => `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
const configured = () => Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID);
const normalizedPhone = (phone) => phone.replace(/\D/g, '');

async function sendText(phone, text) {
  if (!configured()) {
    if (process.env.NODE_ENV === 'production') throw new Error('WhatsApp Cloud API is not configured');
    return { demo: true, messages: [] };
  }
  const { data } = await axios.post(endpoint(), {
    messaging_product: 'whatsapp',
    to: normalizedPhone(phone),
    type: 'text',
    text: { body: text }
  }, {
    timeout: 10000,
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
  });
  return data;
}

async function sendTemplate(phone, name, templateName) {
  if (!configured()) {
    if (process.env.NODE_ENV === 'production') throw new Error('WhatsApp Cloud API is not configured');
    return { demo: true, messages: [] };
  }
  const { data } = await axios.post(endpoint(), {
    messaging_product: 'whatsapp',
    to: normalizedPhone(phone),
    type: 'template',
    template: {
      name: templateName,
      language: { code: 'en_US' },
      components: [{ type: 'body', parameters: [{ type: 'text', text: name }] }]
    }
  }, {
    timeout: 10000,
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
  });
  return data;
}

module.exports = { sendText, sendTemplate, configured, normalizedPhone };
