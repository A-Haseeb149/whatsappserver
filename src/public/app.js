// Tab switching
document.querySelectorAll('.tabs').forEach((tabContainer) => {
  tabContainer.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const parent = tab.closest('.card') || tab.closest('section');
      parent.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      parent
        .querySelectorAll('.tab-content')
        .forEach((c) => c.classList.remove('active'));
      tab.classList.add('active');
      const tabId = 'tab-' + tab.dataset.tab;
      const content = document.getElementById(tabId);
      if (content) content.classList.add('active');
    });
  });
});

function getSessionId() {
  return document.getElementById('sessionId').value.trim() || 'default';
}

function log(message, type) {
  const container = document.getElementById('log-container');
  const empty = container.querySelector('.log-empty');
  if (empty) empty.remove();

  const entry = document.createElement('div');
  entry.className = 'log-entry ' + type;
  const time = new Date().toLocaleTimeString();
  entry.textContent = '[' + time + '] ' + message;
  container.prepend(entry);
}

function updateStatus(status, text) {
  const container = document.getElementById('status-container');
  const dot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  container.classList.remove('hidden');
  dot.className = 'status-dot ' + status;
  statusText.textContent = text;
}

let pollInterval = null;

async function connectQR() {
  const sessionId = getSessionId();
  log('Connecting session "' + sessionId + '" via QR code...', 'info');
  updateStatus('connecting', 'Generating QR code...');

  try {
    const res = await fetch('/api/auth/connect/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();

    if (data.error) {
      log('Error: ' + data.error, 'error');
      return;
    }

    if (data.status === 'already_connected') {
      updateStatus('connected', 'Connected');
      log('Already connected!', 'success');
      return;
    }

    log('Waiting for QR code...', 'info');
    startPolling(sessionId);
  } catch (err) {
    log('Connection error: ' + err.message, 'error');
  }
}

async function connectPhone() {
  const sessionId = getSessionId();
  const phoneNumber = document.getElementById('phoneNumber').value.trim();

  if (!phoneNumber) {
    log('Please enter a phone number', 'error');
    return;
  }

  log('Connecting session "' + sessionId + '" via phone number...', 'info');
  updateStatus('connecting', 'Requesting pairing code...');

  try {
    const res = await fetch('/api/auth/connect/phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, phoneNumber }),
    });
    const data = await res.json();

    if (data.error) {
      log('Error: ' + data.error, 'error');
      return;
    }

    log('Waiting for pairing code...', 'info');
    startPolling(sessionId);
  } catch (err) {
    log('Connection error: ' + err.message, 'error');
  }
}

function startPolling(sessionId) {
  if (pollInterval) clearInterval(pollInterval);

  pollInterval = setInterval(async () => {
    try {
      const res = await fetch('/api/auth/qr/' + sessionId);
      const data = await res.json();

      if (data.status === 'connected') {
        clearInterval(pollInterval);
        pollInterval = null;
        document.getElementById('qr-container').classList.add('hidden');
        document.getElementById('pairing-container').classList.add('hidden');
        updateStatus('connected', 'Connected as ' + (data.user?.id || 'Unknown'));
        log('Connected successfully!', 'success');
        return;
      }

      if (data.status === 'qr' && data.qrDataURL) {
        const qrContainer = document.getElementById('qr-container');
        const qrImage = document.getElementById('qr-image');
        qrImage.src = data.qrDataURL;
        qrContainer.classList.remove('hidden');
        updateStatus('connecting', 'Scan QR code with WhatsApp');
      }

      if (data.status === 'pairing_code' && data.pairingCode) {
        const pairingContainer = document.getElementById('pairing-container');
        document.getElementById('pairing-code').textContent = data.pairingCode;
        pairingContainer.classList.remove('hidden');
        updateStatus('connecting', 'Enter pairing code in WhatsApp');
      }
    } catch (_err) {
      // Polling error, will retry
    }
  }, 2000);
}

async function sendText() {
  const sessionId = getSessionId();
  const to = document.getElementById('text-to').value.trim();
  const text = document.getElementById('text-message').value.trim();

  if (!to || !text) {
    log('Please fill in all fields', 'error');
    return;
  }

  try {
    const res = await fetch('/api/message/send/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, to, text }),
    });
    const data = await res.json();

    if (data.error) {
      log('Error: ' + data.error, 'error');
    } else {
      log('Text sent to ' + data.to + ' (ID: ' + data.messageId + ')', 'success');
    }
  } catch (err) {
    log('Send error: ' + err.message, 'error');
  }
}

async function sendList() {
  const sessionId = getSessionId();
  const to = document.getElementById('list-to').value.trim();
  const title = document.getElementById('list-title').value.trim();
  const text = document.getElementById('list-text').value.trim();
  const buttonText = document.getElementById('list-button').value.trim();
  const sectionsRaw = document.getElementById('list-sections').value.trim();

  if (!to || !text || !buttonText || !sectionsRaw) {
    log('Please fill in all required fields', 'error');
    return;
  }

  let sections;
  try {
    sections = JSON.parse(sectionsRaw);
  } catch (_e) {
    log('Invalid JSON in sections field', 'error');
    return;
  }

  try {
    const res = await fetch('/api/message/send/list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, to, title, text, buttonText, sections }),
    });
    const data = await res.json();

    if (data.error) {
      log('Error: ' + data.error, 'error');
    } else {
      log('List message sent to ' + data.to + ' (ID: ' + data.messageId + ')', 'success');
    }
  } catch (err) {
    log('Send error: ' + err.message, 'error');
  }
}

async function sendPoll() {
  const sessionId = getSessionId();
  const to = document.getElementById('poll-to').value.trim();
  const name = document.getElementById('poll-name').value.trim();
  const optionsRaw = document.getElementById('poll-options').value.trim();
  const selectableCount = parseInt(
    document.getElementById('poll-selectable').value,
    10
  );

  if (!to || !name || !optionsRaw) {
    log('Please fill in all fields', 'error');
    return;
  }

  const values = optionsRaw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (values.length < 2) {
    log('Poll needs at least 2 options', 'error');
    return;
  }

  try {
    const res = await fetch('/api/message/send/poll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, to, name, values, selectableCount }),
    });
    const data = await res.json();

    if (data.error) {
      log('Error: ' + data.error, 'error');
    } else {
      log('Poll sent to ' + data.to + ' (ID: ' + data.messageId + ')', 'success');
    }
  } catch (err) {
    log('Send error: ' + err.message, 'error');
  }
}
