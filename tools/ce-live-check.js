const fs = require('fs');
const net = require('net');

const table = fs.readFileSync(require('path').join(__dirname, '..', 'WD-Trainer v1.04.CT'), 'utf8');
const scripts = [...table.matchAll(/<AssemblerScript>([\s\S]*?)<\/AssemblerScript>/g)]
  .map(match => match[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));

const socket = net.connect('\\\\.\\pipe\\CE_MCP_Bridge_v99');
let buffer = Buffer.alloc(0);
let pending;
socket.setTimeout(120000, () => socket.destroy(Error('Bridge timeout')));
socket.on('data', data => {
  buffer = Buffer.concat([buffer, data]);
  if (buffer.length < 4) return;
  const size = buffer.readUInt32LE(0);
  if (buffer.length < size + 4) return;
  const response = JSON.parse(buffer.subarray(4, size + 4).toString());
  buffer = buffer.subarray(size + 4);
  pending?.(response);
  pending = null;
});
socket.on('error', error => { console.error(error.message); process.exitCode = 1; });

function call(method, params = {}) {
  return new Promise(resolve => {
    pending = resolve;
    const body = Buffer.from(JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }));
    const header = Buffer.alloc(4);
    header.writeUInt32LE(body.length);
    socket.write(Buffer.concat([header, body]));
  });
}

socket.on('connect', async () => {
  let failures = 0;
  for (let i = 0; i < scripts.length; i++) {
    for (const enable of [true, false]) {
      const result = await call('auto_assemble_check', { script: scripts[i], enable });
      const status = result.result?.valid === true ? 'OK' : 'FAIL';
      if (status === 'FAIL') failures++;
      console.log(`${String(i).padStart(2)} ${enable ? 'enable' : 'disable'} ${status} ${JSON.stringify(result.result?.errors || result.error || [])}`);
    }
  }
  console.log(`${scripts.length} scripts checked, ${failures} failures`);
  socket.end();
  process.exitCode = failures ? 1 : 0;
});
