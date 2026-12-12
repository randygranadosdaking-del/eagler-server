const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Eaglercraft WSS Proxy Active');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (client) => {
  const protocols = client.protocol ? [client.protocol] : [];
  const target = new WebSocket('ws://eu17-free.falixserver.net:20374', protocols);
  const queue = [];

  target.on('open', () => {
    while (queue.length > 0) {
      const msg = queue.shift();
      target.send(msg.data, { binary: msg.isBinary });
    }
  });

  client.on('message', (data, isBinary) => {
    if (target.readyState === WebSocket.OPEN) {
      target.send(data, { binary: isBinary });
    } else if (target.readyState === WebSocket.CONNECTING) {
      queue.push({ data, isBinary });
    }
  });

  target.on('message', (data, isBinary) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data, { binary: isBinary });
    }
  });

  client.on('close', () => target.close());
  target.on('close', () => client.close());
  target.on('error', (err) => {
    console.error('Target error:', err.message);
    client.close();
  });
  client.on('error', () => target.close());
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`WSS Proxy listening on port ${PORT}`);
});
