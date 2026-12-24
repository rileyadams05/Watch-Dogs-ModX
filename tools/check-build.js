const fs = require('fs');
const crypto = require('crypto');
const locate = require('./game-files');
const profile = require('./compatibility.json');

function hash(file) {
  const digest = crypto.createHash('sha256');
  const fd = fs.openSync(file, 'r');
  try {
    const buffer = Buffer.alloc(1024 * 1024);
    for (;;) {
      const size = fs.readSync(fd, buffer, 0, buffer.length, null);
      if (!size) break;
      digest.update(buffer.subarray(0, size));
    }
  } finally { fs.closeSync(fd); }
  return digest.digest('hex').toUpperCase();
}

try {
  const files=locate(process.argv[2]);
  const dll=hash(files.dll);
  console.log('Engine:',files.dll,dll);
  if (fs.existsSync(files.exe)) {
    console.log('Wrapper (informational):',hash(files.exe)===profile.exeSha256?'reference':'different');
  }
  if (dll!==profile.dllSha256) {
    console.warn('Different engine. Verify all signatures, original bytes and gameplay before claiming compatibility.');
  } else console.log('Reference engine fingerprint. Storefront and gameplay are separate checks.');
} catch (error) {
  console.error(error.message);
  process.exitCode=2;
}
