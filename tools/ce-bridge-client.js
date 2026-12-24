const net = require('net');

const method = process.argv[2];
const params = process.argv[3] ? JSON.parse(process.argv[3]) : {};
if (!method) throw Error('Usage: node ce-bridge-client.js method [params-json]');

const socket = net.connect('\\\\.\\pipe\\CE_MCP_Bridge_v99');
const request = Buffer.from(JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }));
let buffer = Buffer.alloc(0);
socket.setTimeout(120000, () => socket.destroy(Error('Pipe timeout')));
socket.on('connect', () => socket.write(Buffer.concat([Buffer.from([
  request.length & 255, (request.length >>> 8) & 255,
  (request.length >>> 16) & 255, (request.length >>> 24) & 255
]), request])));
socket.on('data', data => {
  buffer = Buffer.concat([buffer, data]);
  if (buffer.length < 4) return;
  const length = buffer.readUInt32LE(0);
  if (buffer.length < length + 4) return;
  const result = JSON.parse(buffer.subarray(4, length + 4).toString());
  console.log(JSON.stringify(result, null, 2));
  socket.end();
  if (result.error || result.result?.success === false) process.exitCode = 1;
});
socket.on('error', error => { console.error(error.message); process.exitCode = 1; });
