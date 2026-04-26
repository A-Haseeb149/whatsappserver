const express = require('express');
const {
  sendTextMessage,
  sendListMessage,
  sendPollMessage,
} = require('../whatsapp/messages');

const router = express.Router();

// Send text message
router.post('/send/text', async (req, res) => {
  try {
    const { sessionId, to, text } = req.body;
    if (!sessionId || !to || !text) {
      return res
        .status(400)
        .json({ error: 'sessionId, to, and text are required' });
    }

    const result = await sendTextMessage(sessionId, to, text);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send list message
router.post('/send/list', async (req, res) => {
  try {
    const { sessionId, to, title, text, buttonText, sections } = req.body;
    if (!sessionId || !to || !text || !buttonText || !sections) {
      return res.status(400).json({
        error: 'sessionId, to, text, buttonText, and sections are required',
      });
    }

    const result = await sendListMessage(sessionId, to, {
      title,
      text,
      buttonText,
      sections,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send poll message
router.post('/send/poll', async (req, res) => {
  try {
    const { sessionId, to, name, values, selectableCount } = req.body;
    if (!sessionId || !to || !name || !values) {
      return res.status(400).json({
        error: 'sessionId, to, name, and values are required',
      });
    }

    if (!Array.isArray(values) || values.length < 2) {
      return res
        .status(400)
        .json({ error: 'values must be an array with at least 2 options' });
    }

    const result = await sendPollMessage(sessionId, to, {
      name,
      values,
      selectableCount,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
