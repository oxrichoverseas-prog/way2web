const http = require('http');

const boundary = '----FormBoundary7MA4YWxkTrZu0gW';

function addField(name, value) {
  return `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`;
}

function addFile(name, filename, content) {
  return `--${boundary}\r\nContent-Disposition: form-data; name="${name}"; filename="${filename}"\r\nContent-Type: application/pdf\r\n\r\n${content}\r\n`;
}

const body = 
  addField('full_name', 'Test User') +
  addField('mobile_number', '1234567890') +
  addField('email', 'testuser@test.com') +
  addField('password', '123456') +
  addField('city', 'Hyderabad') +
  addField('experience', '10') +
  addField('interested_courses', 'BE/Btech') +
  addFile('id_proof', 'test.pdf', 'fake-pdf-content') +
  addFile('business_proof', 'test2.pdf', 'fake-pdf-content') +
  `--${boundary}--\r\n`;

const options = {
  hostname: 'localhost',
  port: 5555,
  path: '/api/agent-auth/register',
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': Buffer.byteLength(body)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
  });
});

req.on('error', (e) => console.error('Req error:', e.message));
req.write(body);
req.end();
