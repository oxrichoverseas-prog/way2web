const fs = require('fs');
const archiver = require('archiver');

const output = fs.createWriteStream('backend_deploy.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => console.log('Backend ZIP created. Total bytes: ' + archive.pointer()));
archive.on('error', (err) => { throw err; });
archive.pipe(output);

// Add backend directory, excluding node_modules
archive.directory('backend/', false, (entry) => {
    if (entry.name.includes('node_modules')) return false;
    return entry;
});

archive.finalize();
