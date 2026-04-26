const { getClient } = require('./client');

function formatJid(number) {
  const clean = number.replace(/[^0-9]/g, '');
  return clean.includes('@') ? clean : `${clean}@s.whatsapp.net`;
}

async function sendTextMessage(sessionId, to, text) {
  const client = getClient(sessionId);
  if (!client || client.status !== 'connected') {
    throw new Error('Client not connected');
  }

  const jid = formatJid(to);
  const result = await client.socket.sendMessage(jid, { text });
  return { success: true, messageId: result.key.id, to: jid };
}

async function sendListMessage(sessionId, to, { title, text, buttonText, sections }) {
  const client = getClient(sessionId);
  if (!client || client.status !== 'connected') {
    throw new Error('Client not connected');
  }

  const jid = formatJid(to);
  const result = await client.socket.sendMessage(jid, {
    text,
    title,
    buttonText,
    sections,
  });
  return { success: true, messageId: result.key.id, to: jid };
}

async function sendPollMessage(sessionId, to, { name, values, selectableCount }) {
  const client = getClient(sessionId);
  if (!client || client.status !== 'connected') {
    throw new Error('Client not connected');
  }

  const jid = formatJid(to);
  const result = await client.socket.sendMessage(jid, {
    poll: {
      name,
      values,
      selectableCount: selectableCount || 1,
    },
  });
  return { success: true, messageId: result.key.id, to: jid };
}

module.exports = {
  sendTextMessage,
  sendListMessage,
  sendPollMessage,
};
