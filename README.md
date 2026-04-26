# WhatsApp Server

A custom WhatsApp server built with Node.js and [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys). Connect your WhatsApp number and send messages via REST API or a built-in web dashboard.

## Features

- **Connect via QR Code** - Scan a QR code from the web dashboard to link your WhatsApp
- **Connect via Phone Number** - Enter your phone number to get a pairing code
- **Send Text Messages** - Send text messages to any WhatsApp number
- **Send List Messages** - Send interactive list messages with sections and options
- **Send Poll Messages** - Send polls with multiple options
- **Multi-Session Support** - Connect multiple WhatsApp accounts simultaneously
- **Session Persistence** - Sessions are saved and restored automatically
- **Web Dashboard** - Built-in UI for managing connections and sending messages

## Quick Start

### Prerequisites

- Node.js 18+ installed

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/whatsappserver.git
cd whatsappserver
npm install
```

### Running

```bash
# Start the server
npm start

# Development mode (auto-restart on changes)
npm run dev
```

The server starts on `http://localhost:3000` by default. Set the `PORT` environment variable to change it.

## Web Dashboard

Open `http://localhost:3000` in your browser to access the dashboard where you can:

1. **Connect** - Generate a QR code or request a pairing code
2. **Send Messages** - Send text, list, or poll messages through the UI
3. **View Logs** - See real-time response logs

## API Reference

### Authentication

#### Connect via QR Code

```http
POST /api/auth/connect/qr
Content-Type: application/json

{
  "sessionId": "my-session"
}
```

#### Connect via Phone Number

```http
POST /api/auth/connect/phone
Content-Type: application/json

{
  "sessionId": "my-session",
  "phoneNumber": "1234567890"
}
```

#### Get QR Code / Pairing Code

```http
GET /api/auth/qr/:sessionId
```

Returns the QR code as a data URL or the pairing code depending on the connection method.

#### Check Session Status

```http
GET /api/auth/status/:sessionId
```

#### List All Sessions

```http
GET /api/auth/sessions
```

#### Disconnect Session

```http
POST /api/auth/disconnect/:sessionId
```

#### Delete Session

```http
DELETE /api/auth/session/:sessionId
```

### Messages

#### Send Text Message

```http
POST /api/message/send/text
Content-Type: application/json

{
  "sessionId": "my-session",
  "to": "1234567890",
  "text": "Hello from WhatsApp Server!"
}
```

#### Send List Message

```http
POST /api/message/send/list
Content-Type: application/json

{
  "sessionId": "my-session",
  "to": "1234567890",
  "title": "Menu",
  "text": "Please select an option",
  "buttonText": "View Options",
  "sections": [
    {
      "title": "Section 1",
      "rows": [
        {
          "title": "Option 1",
          "description": "First option",
          "rowId": "opt1"
        },
        {
          "title": "Option 2",
          "description": "Second option",
          "rowId": "opt2"
        }
      ]
    }
  ]
}
```

#### Send Poll Message

```http
POST /api/message/send/poll
Content-Type: application/json

{
  "sessionId": "my-session",
  "to": "1234567890",
  "name": "What is your favorite color?",
  "values": ["Red", "Blue", "Green", "Yellow"],
  "selectableCount": 1
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3000`  | Server port |

## Project Structure

```
whatsappserver/
├── src/
│   ├── index.js              # Express server entry point
│   ├── config.js             # Configuration
│   ├── whatsapp/
│   │   ├── client.js         # WhatsApp client management (Baileys)
│   │   ├── messages.js       # Message sending functions
│   │   └── session.js        # Session persistence
│   ├── routes/
│   │   ├── auth.js           # Auth & connection routes
│   │   └── messages.js       # Message sending routes
│   └── public/
│       ├── index.html        # Dashboard UI
│       ├── style.css         # Styles (WhatsApp-themed)
│       └── app.js            # Frontend JavaScript
├── sessions/                 # Session data (gitignored)
├── package.json
└── README.md
```

## License

MIT
