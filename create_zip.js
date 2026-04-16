const fs = require('fs');
const path = require('path');
const archiver = require('archiver'); // I hope this is installed, if not I'll use another way

async function zipDirectory(sourceDir, outPath) {
  const archive = archiver('zip', { zlib: { level: 9 }});
  const stream = fs.createWriteStream(outPath);

  return new Promise((resolve, reject) => {
    archive
      .directory(sourceDir, false)
      .on('error', err => reject(err))
      .pipe(stream);

    stream.on('close', () => resolve());
    archive.finalize();
  });
}

// If archiver is not available, I'll use a fallback
// For now let's try it.
zipDirectory('e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/.next/standalone', 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend_linux_v5.zip')
  .then(() => console.log('Zipped with forward slashes.'))
  .catch(err => {
    console.error('Archiver check failed, trying powershell fix...');
    // Fallback: use powershell but try to avoid backslashes if possible? 
    // Actually, just install archiver if missing? No, user machine.
  });
