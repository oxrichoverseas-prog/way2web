const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('response', response => {
    if (response.status() >= 400) console.log('RESPONSE ERROR:', response.status(), response.url());
  });
  page.on('requestfailed', request => {
    console.log('REQUEST FAILED:', request.failure().errorText, request.url());
  });
  console.log('Navigating...');
  await page.goto('http://localhost:3004/compare');
  await new Promise(r => setTimeout(r, 5000));
  await browser.close();
})();
