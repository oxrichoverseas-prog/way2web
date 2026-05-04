const fs = require('fs');
let c = fs.readFileSync('frontend/src/app/page.tsx', 'utf8');

// 1. Restore 2-column grid layout
c = c.replace(
  `<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>`,
  `<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-[60px] items-center text-center lg:text-left">`
);

// 2. Restore left column alignment
c = c.replace(
  `{/* Text Content - Centered */}\n            <div className="max-w-[760px] mx-auto flex flex-col items-center">`,
  `{/* LEFT: Text Content */}\r\n            <div className="max-w-[760px] mx-auto lg:mx-0 flex flex-col items-center lg:items-start">`
);

// 3. Restore search suggestions alignment
c = c.replace(
  `<div className="flex flex-wrap justify-center gap-2 mt-4">`,
  `<div className="flex flex-wrap justify-center lg:justify-start gap-2 mt-4">`
);

// 4. Restore RIGHT stats section - replace horizontal scroll with grid
c = c.replace(
  `{/* Stats Cards - Auto-swiping horizontal */}
            <div className="animate-fade-in-up delay-300" style={{ width: '100%', maxWidth: 900, marginTop: 40, overflow: 'hidden', position: 'relative' }}>
              <div style={{ display: 'flex', gap: 16, transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)', transform: \`translateX(-\${heroCardIndex * 220}px)\` }}>`,
  `{/* RIGHT: Stats Cards + Floating Elements */}
            <div className="animate-fade-in-up delay-300 flex flex-col gap-5 mt-10 lg:mt-0 relative">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-5">`
);

// 5. Fix stat card style back to grid style
c = c.replace(
  /textAlign: 'center', padding: '28px 20px', borderRadius: 24, minWidth: 200, flexShrink: 0,/g,
  `textAlign: 'center', padding: '28px 16px', borderRadius: 24,`
);

// 6. Replace swipe indicators + feature badges with original floating cards
c = c.replace(
  `              </div>
              {/* Swipe indicators */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
                {[0,1,2,3].map(i => (
                  <button key={i} onClick={() => setHeroCardIndex(i)} style={{ width: heroCardIndex === i ? 24 : 8, height: 8, borderRadius: 4, background: heroCardIndex === i ? '#1D5D9B' : 'rgba(0,0,0,0.15)', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
                ))}
              </div>
              {/* Feature badges */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20, flexWrap: 'wrap' }}>
                {[
                  { icon: '⚡', text: 'Instant Application' },
                  { icon: '🔒', text: 'Secure & Trusted' },
                  { icon: '🎯', text: 'Real-time Tracking' },
                ].map(f => (
                  <div key={f.text} style={{ padding: '10px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 16px rgba(31,38,135,0.06)' }}>
                    <span style={{ fontSize: 16 }}>{f.icon}</span>
                    <span style={{ color: '#0f172a', fontSize: 13, fontWeight: 700 }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>`,
  `              </div>

              {/* Floating Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                {[
                  { icon: '⚡', text: 'Instant Application', sub: 'Apply in minutes' },
                  { icon: '🔒', text: 'Secure & Trusted', sub: '100% data protection' },
                ].map(f => (
                  <div key={f.text} style={{
                    padding: '18px 20px', borderRadius: 18,
                    background: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.9)',
                    display: 'flex', alignItems: 'center', gap: 14,
                    boxShadow: '0 10px 30px rgba(31,38,135,0.06)'
                  }}>
                    <span style={{ fontSize: 24, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}>{f.icon}</span>
                    <div>
                      <div style={{ color: '#0f172a', fontSize: 14, fontWeight: 800 }}>{f.text}</div>
                      <div style={{ color: '#475569', fontSize: 12, marginTop: 3, fontWeight: 600 }}>{f.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>`
);

fs.writeFileSync('frontend/src/app/page.tsx', c);
console.log('Hero restored to 2-column layout, Featured Unis still below marquee');
