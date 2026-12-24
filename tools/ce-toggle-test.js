const net = require('net');

const ids = process.argv[2]
  ? process.argv[2].split(',').map(Number)
  : [1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const socket = net.connect('\\\\.\\pipe\\CE_MCP_Bridge_v99');
let buffer = Buffer.alloc(0);
let resolveCurrent;
socket.setTimeout(120000, () => socket.destroy(Error('Bridge timeout')));
socket.on('data', data => {
  buffer = Buffer.concat([buffer, data]);
  if (buffer.length < 4) return;
  const size = buffer.readUInt32LE(0);
  if (buffer.length < size + 4) return;
  const response = JSON.parse(buffer.subarray(4, size + 4).toString());
  buffer = buffer.subarray(size + 4);
  resolveCurrent?.(response);
  resolveCurrent = null;
});
socket.on('error', error => { console.error(error.message); process.exitCode = 1; });
function call(code) {
  return new Promise(resolve => {
    resolveCurrent = resolve;
    const body = Buffer.from(JSON.stringify({ jsonrpc: '2.0', method: 'evaluate_lua', params: { code }, id: 1 }));
    const header = Buffer.alloc(4);
    header.writeUInt32LE(body.length);
    socket.write(Buffer.concat([header, body]));
  });
}
socket.on('connect', async () => {
  let failures = 0;
  for (const id of ids) {
    const set = await call(`local r=getAddressList().getMemoryRecordByID(${id}); r.Active=true; return tostring(r.Active)`);
    const on = set.result?.result;
    if (on !== 'true') failures++;
    console.log(`${String(id).padStart(2)} on=${on ?? JSON.stringify(set.error || set.result)}`);
    const clear = await call(`local r=getAddressList().getMemoryRecordByID(${id}); r.Active=false; return tostring(r.Active)`);
    const off = clear.result?.result;
    if (off !== 'false') failures++;
    console.log(`   off=${off ?? JSON.stringify(clear.error || clear.result)}`);
  }
  console.log(`Toggle failures: ${failures}`);
  socket.end();
  process.exitCode = failures ? 1 : 0;
});
