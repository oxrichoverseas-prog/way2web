const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const output = fs.createWriteStream('frontend_standalone_deploy.zip');
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => console.log('Deployment ZIP created. Total bytes: ' + archive.pointer()));
archive.on('error', (err) => { throw err; });
archive.pipe(output);

// 1. standalone files
archive.directory('frontend/.next/standalone/', false);

// 2. static files (must be inside .next/static in standalone)
archive.directory('frontend/.next/static/', '.next/static');

// 3. public files
archive.directory('frontend/public/', 'public');

archive.finalize();
