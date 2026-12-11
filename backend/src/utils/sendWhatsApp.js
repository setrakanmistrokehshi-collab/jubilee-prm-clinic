const { whatsappClient } = require('../config/whatsapp');

async function sendWhatsAppText(to, text) {
  if (process.env.NODE_ENV !== 'production' && !process.env.WHATSAPP_TOKEN) return { demo: true };
  const response = await whatsappClient().post('/messages', {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: false, body: text }
  });
  return response.data;
}

async function sendWhatsAppTemplate(to, name, templateName) {
  if (process.env.NODE_ENV !== 'production' && !process.env.WHATSAPP_TOKEN) return { demo: true };
  const response = await whatsappClient().post('/messages', {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: templateName,
      language: { code: 'en_US' },
      components: [{ type: 'body', parameters: [{ type: 'text', text: name }] }]
    }
  });
  return response.data;
}

module.exports = { sendWhatsAppText, sendWhatsAppTemplate };
