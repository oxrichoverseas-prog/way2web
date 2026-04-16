const https = require('https');
https.get('https://way2vidyalaya.in/universities', (res) => {
  let data = '';
  res.on('data', (c) => data += c);
  res.on('end', () => {
    const scripts = data.match(/src="([^"]+\.js)"/g) || [];
    console.log('Is d13637a34509cae8 inside the HTML?:', scripts.some(s => s.includes('d13637a34509cae8')));
    console.log(scripts);
    
    // Check if the HTML itself has localhost strings
    if (data.includes('localhost:5005')) console.log('HTML CONTAINS localhost:5005!');
    else if (data.includes('localhost:5000')) console.log('HTML CONTAINS localhost:5000!');
    else console.log('HTML IS FREE OF LOCALHOST.');
  });
}).on('error', console.error);
