const fs = require('fs');
const file = 'e:/Pavan projects gravity/all projects/htdocs/mahesh/way2vidyalaya/frontend/src/app/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add sitePhone state
if (!content.includes('const [sitePhone, setSitePhone] = useState')) {
  content = content.replace(
    /const \[loading, setLoading\] = useState\(true\);\r?\n\s*const testimonials = testimonialData;/g,
    `const [loading, setLoading] = useState(true);
  const [sitePhone, setSitePhone] = useState('9100040866');
  const testimonials = testimonialData;`
  );
}

// 2. Add sitePhone from settings
if (!content.includes('setSitePhone(settingsRes.data.site_phone);')) {
  content = content.replace(
    /if \(settingsRes\?\.data\) \{\r?\n\s*if \(settingsRes\.data\.hero_video_url\) \{/g,
    `if (settingsRes?.data) {
          if (settingsRes.data.site_phone) {
            setSitePhone(settingsRes.data.site_phone);
          }
          if (settingsRes.data.hero_video_url) {`
  );
}

// 3. Add waUrl logic and the button to Featured Universities
if (!content.includes('const waUrl =')) {
  content = content.replace(
    /const acceptDisplay = uni\.acceptance_rate \? `\$\{uni\.acceptance_rate\}%` : 'N\/A';\r?\n\s*return \(/g,
    `const acceptDisplay = uni.acceptance_rate ? \`\${uni.acceptance_rate}%\` : 'N/A';
                
                const waMessage = encodeURIComponent(\`I want to apply to \${uni.name} directly.\`);
                const waUrl = \`https://wa.me/\${sitePhone.replace(/[^0-9]/g, '')}?text=\${waMessage}\`;
                
                return (`
  );
}

// 4. Update the Action Buttons
if (!content.includes('#25D366')) {
  content = content.replace(
    /\{\/\* Action Buttons \*\/\}\r?\n\s*<div style=\{\{ marginTop: 'auto', display: 'flex', gap: 8 \}\}>\r?\n([\s\S]*?)<\/div>\r?\n\s*<\/div>\r?\n\s*<\/div>/g,
    `{/* Action Buttons */}
                    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
$1</div>
                      <a href={waUrl} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px', borderRadius: 12, background: '#25D366', color: 'white', fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.3s', boxShadow: '0 4px 12px rgba(37,211,102,0.2)' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(37,211,102,0.3)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,211,102,0.2)'; }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                        Direct Apply
                      </a>
                    </div>
                  </div>
                </div>`
  );
}

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated page.tsx');
