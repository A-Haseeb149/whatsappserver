const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  makeCacheableSignalKeyStore,
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const QRCode = require('qrcode');
const { ensureSessionDir } = require('./session');

const logger = pino({ level: 'silent' });

// Store active clients: sessionId -> { socket, qr, status, user }
const clients = new Map();

function getClient(sessionId) {
  return clients.get(sessionId) || null;
}

function getAllClients() {
  const result = {};
  for (const [id, client] of clients.entries()) {
    result[id] = {
      status: client.status,
      user: client.user || null,
      qr: client.status === 'qr' ? 'available' : null,
    };
  }
  return result;
}

async function createClient(sessionId, { usePairingCode, phoneNumber } = {}) {
  if (clients.has(sessionId) && clients.get(sessionId).status === 'connected') {
    return { status: 'already_connected', user: clients.get(sessionId).user };
  }

  const sessionDir = ensureSessionDir(sessionId);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const clientData = {
    socket: null,
    qr: null,
    qrDataURL: null,
    status: 'connecting',
    user: null,
    pairingCode: null,
  };
  clients.set(sessionId, clientData);

  const socket = makeWASocket({
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    printQRInTerminal: !usePairingCode,
    logger,
    browser: ['WhatsApp Server', 'Chrome', '1.0.0'],
    generateHighQualityLinkPreview: true,
  });

  clientData.socket = socket;

  // Handle pairing code for phone number connection
  if (usePairingCode && phoneNumber && !state.creds.registered) {
    setTimeout(async () => {
      try {
        const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
        const code = await socket.requestPairingCode(cleanNumber);
        clientData.pairingCode = code;
        clientData.status = 'pairing_code';
        console.log(`[${sessionId}] Pairing code: ${code}`);
      } catch (err) {
        console.error(`[${sessionId}] Pairing code error:`, err.message);
        clientData.status = 'error';
      }
    }, 3000);
  }

  socket.ev.on('creds.update', saveCreds);

  socket.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr && !usePairingCode) {
      clientData.qr = qr;
      clientData.status = 'qr';
      try {
        clientData.qrDataURL = await QRCode.toDataURL(qr, { width: 300 });
      } catch (_err) {
        // QR generation failed
      }
      console.log(`[${sessionId}] QR code generated`);
    }

    if (connection === 'close') {
      const statusCode =
        lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log(
        `[${sessionId}] Connection closed. Status: ${statusCode}. Reconnecting: ${shouldReconnect}`
      );

      if (shouldReconnect) {
        clientData.status = 'reconnecting';
        await createClient(sessionId, { usePairingCode, phoneNumber });
      } else {
        clientData.status = 'disconnected';
        clients.delete(sessionId);
      }
    } else if (connection === 'open') {
      clientData.status = 'connected';
      clientData.user = socket.user;
      clientData.qr = null;
      clientData.qrDataURL = null;
      clientData.pairingCode = null;
      console.log(`[${sessionId}] Connected as ${socket.user?.id}`);
    }
  });

  return { status: clientData.status };
}

async function disconnectClient(sessionId) {
  const client = clients.get(sessionId);
  if (!client || !client.socket) {
    return false;
  }
  await client.socket.logout();
  clients.delete(sessionId);
  return true;
}

module.exports = {
  createClient,
  getClient,
  getAllClients,
  disconnectClient,
};
