const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

async function zipDir(sourceDir, outPath) {
  const archive = archiver('zip', { zlib: { level: 9 } });
  const stream = fs.createWriteStream(outPath);
  return new Promise((resolve, reject) => {
    archive.directory(sourceDir, false)
      .on('error', err => reject(err))
      .pipe(stream);
    stream.on('close', () => resolve());
    archive.finalize();
  });
}

async function main() {
  console.log('Zipping backend...');
  await zipDir('backend', 'backend.zip');
  console.log('Zipping frontend...');
  await zipDir('frontend', 'frontend.zip');
  console.log('Done!');
}

main();
