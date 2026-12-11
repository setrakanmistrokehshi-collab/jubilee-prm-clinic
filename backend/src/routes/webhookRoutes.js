const express = require('express');
const whatsapp = require('../controllers/whatsappController');
const asyncHandler = require('../middleware/asyncHandler');
const { verifyWebhookSignature } = require('../middleware/security');

const router = express.Router();
router.get('/whatsapp', (req, res) => {
  const valid = req.query['hub.mode'] === 'subscribe'
    && process.env.WHATSAPP_VERIFY_TOKEN
    && req.query['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN;
  if (!valid) return res.sendStatus(403);
  res.status(200).send(String(req.query['hub.challenge'] || ''));
});
router.post('/whatsapp', verifyWebhookSignature, asyncHandler(whatsapp.receiveWebhook));

module.exports = router;
