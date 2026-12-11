const Message = require('../models/Message');
const Patient = require('../models/Patient');
const Campaign = require('../models/Campaign');
const { sendText, sendTemplate, normalizedPhone } = require('../utils/whatsapp');
const { cleanText } = require('../utils/validators');
const { encryptField, hashPhone } = require('../utils/encryption');

async function sendMessage(req, res) {
  const { to, message, name } = req.validated.body;
  const phone = normalizedPhone(to);
  const meta = await sendText(phone, cleanText(message));
  const saved = await Message.create({
    from: process.env.WHATSAPP_PHONE_ID || 'clinic',
    to: phone,
    name: name || phone,
    text: cleanText(message),
    direction: 'out',
    phone,
    status: meta.demo ? 'sent' : 'sent',
    metaMessageId: meta.messages && meta.messages[0] && meta.messages[0].id
  });
  res.status(201).json({ message: saved, demo: Boolean(meta.demo) });
}

async function broadcast(req, res) {
  const { templateName, campaignName, recipients } = req.validated.body;
  if (!['well_child_reminder', 'annual_recall', 'flu_shot_drive'].includes(templateName)) {
    return res.status(400).json({ error: 'Template is not allowed', code: 'ERR_VALIDATION' });
  }
  let sentCount = 0;
  for (const recipient of recipients) {
    try {
      const meta = await sendTemplate(recipient.phone, recipient.name, templateName);
      await Message.create({
        from: process.env.WHATSAPP_PHONE_ID || 'clinic',
        to: normalizedPhone(recipient.phone),
        name: recipient.name,
        text: `[Template: ${templateName}] Hi ${recipient.name}`,
        direction: 'out',
        phone: normalizedPhone(recipient.phone),
        status: 'sent',
        templateName,
        metaMessageId: meta.messages && meta.messages[0] && meta.messages[0].id
      });
      sentCount += 1;
    } catch (error) {
      console.error('WhatsApp broadcast delivery failed:', error.message);
    }
  }
  const campaign = await Campaign.create({
    name: campaignName,
    templateName,
    recipientsCount: recipients.length,
    sentCount,
    status: sentCount === recipients.length ? 'Sent' : sentCount ? 'Partial' : 'Failed'
  });
  res.status(201).json({ campaign, sentCount, demo: process.env.NODE_ENV !== 'production' && !process.env.WHATSAPP_TOKEN });
}

async function receiveWebhook(req, res) {
  const value = req.body && req.body.entry && req.body.entry[0] && req.body.entry[0].changes && req.body.entry[0].changes[0] && req.body.entry[0].changes[0].value;
  if (value && value.messages && value.messages[0]) {
    const message = value.messages[0];
    const phone = normalizedPhone(message.from || '');
    const text = message.text && message.text.body ? message.text.body : '[Media message]';
    const name = value.contacts && value.contacts[0] && value.contacts[0].profile && value.contacts[0].profile.name || phone;
    await Message.updateOne({ metaMessageId: message.id }, {
      $setOnInsert: { from: phone, to: process.env.WHATSAPP_PHONE_ID || 'clinic', name, text: cleanText(text), direction: 'in', phone, status: 'delivered', metaMessageId: message.id }
    }, { upsert: true });
    await Patient.updateOne({ phoneHash: hashPhone(phone) }, {
      $setOnInsert: { name, fullName: name, phone: encryptField(phone), phoneHash: hashPhone(phone), type: 'WhatsApp Inquiry', status: 'Expected', bill: 0, notes: 'Created from WhatsApp inquiry' }
    }, { upsert: true, runValidators: true });
  }
  const statuses = value && value.statuses || [];
  await Promise.all(statuses.filter((item) => item.id).map((item) => Message.updateOne(
    { metaMessageId: item.id },
    { status: ['sent', 'delivered', 'read', 'failed'].includes(item.status) ? item.status : 'sent' }
  )));
  res.sendStatus(200);
}

module.exports = { sendMessage, broadcast, receiveWebhook };
