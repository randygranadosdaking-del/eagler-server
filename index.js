const { WebSocketServer, WebSocket } = require('ws');
const wss = new WebSocketServer({ port: process.env.PORT || 8080 });

wss.on('connection', (client) => {
  const target = new WebSocket('ws://eu17-free.falixserver.net:20374');
  const queue = [];

  target.on('open', () => {
    while (queue.length) target.send(queue.shift());
  });

  client.on('message', (data, isBinary) => {
    if (target.readyState === WebSocket.OPEN) {
      target.send(data, { binary: isBinary });
    } else {
      queue.push(data);
    }
  });

  target.on('message', (data, isBinary) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data, { binary: isBinary });
    }
  });

  client.on('close', () => target.close());
  target.on('close', () => client.close());
  target.on('error', () => client.close());
});
