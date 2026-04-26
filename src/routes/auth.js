const express = require('express');
const {
  createClient,
  getClient,
  getAllClients,
  disconnectClient,
} = require('../whatsapp/client');
const { deleteSession, listSessions } = require('../whatsapp/session');

const router = express.Router();

// Connect with QR code
router.post('/connect/qr', async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const result = await createClient(sessionId, { usePairingCode: false });
    res.json({ sessionId, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Connect with phone number (pairing code)
router.post('/connect/phone', async (req, res) => {
  try {
    const { sessionId, phoneNumber } = req.body;
    if (!sessionId || !phoneNumber) {
      return res
        .status(400)
        .json({ error: 'sessionId and phoneNumber are required' });
    }

    const result = await createClient(sessionId, {
      usePairingCode: true,
      phoneNumber,
    });
    res.json({ sessionId, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get QR code for a session
router.get('/qr/:sessionId', async (_req, res) => {
  try {
    const { sessionId } = _req.params;
    const client = getClient(sessionId);

    if (!client) {
      return res.status(404).json({ error: 'Session not found. Start connection first.' });
    }

    if (client.status === 'connected') {
      return res.json({ status: 'connected', user: client.user });
    }

    if (client.status === 'pairing_code') {
      return res.json({ status: 'pairing_code', pairingCode: client.pairingCode });
    }

    if (client.qrDataURL) {
      return res.json({ status: 'qr', qrDataURL: client.qrDataURL });
    }

    res.json({ status: client.status, message: 'QR code not yet generated. Please wait...' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get session status
router.get('/status/:sessionId', async (_req, res) => {
  try {
    const { sessionId } = _req.params;
    const client = getClient(sessionId);

    if (!client) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      sessionId,
      status: client.status,
      user: client.user || null,
      pairingCode: client.pairingCode || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all sessions
router.get('/sessions', async (_req, res) => {
  try {
    const activeSessions = getAllClients();
    const storedSessions = listSessions();
    res.json({ active: activeSessions, stored: storedSessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Disconnect a session
router.post('/disconnect/:sessionId', async (_req, res) => {
  try {
    const { sessionId } = _req.params;
    const result = await disconnectClient(sessionId);

    if (result) {
      res.json({ success: true, message: `Session ${sessionId} disconnected` });
    } else {
      res.status(404).json({ error: 'Session not found or not connected' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete session data
router.delete('/session/:sessionId', async (_req, res) => {
  try {
    const { sessionId } = _req.params;
    await disconnectClient(sessionId).catch(() => {});
    const deleted = deleteSession(sessionId);

    if (deleted) {
      res.json({ success: true, message: `Session ${sessionId} deleted` });
    } else {
      res.status(404).json({ error: 'Session not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
