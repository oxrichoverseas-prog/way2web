'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const API = '/api';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({ full_name: '', email: '', phone: '', preferred_date: '', preferred_time: '', topic: '', agreed: false });
  const [bookingStatus, setBookingStatus] = useState<'idle'|'submitting'|'success'|'error'>('idle');
  const [bookingMsg, setBookingMsg] = useState('');
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const logoUrl = siteSettings.site_logo ? `${API.replace('/api', '')}${siteSettings.site_logo}` : '/images/logo.png';
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    setIsLoggedIn(!!localStorage.getItem('token'));

    // Cart count
    const updateCartCount = () => {
      try {
        const saved = localStorage.getItem('w2v_cart');
        if (saved) { setCartCount(JSON.parse(saved).length); } else { setCartCount(0); }
      } catch { setCartCount(0); }
    };
    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('storage', updateCartCount);

    // Fetch dynamic logo & settings
    (async () => {
      try {
        const res = await fetch(`${API}/admin/settings/public`);
        const data = await res.json();
        if (data.success && data.data) {
          setSiteSettings(data.data);
        }
      } catch {}
    })();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('storage', updateCartCount);
    };
  }, []);

  const handleBookingSubmit = async () => {
    if (!bookingForm.full_name || !bookingForm.email || !bookingForm.phone) {
      setBookingMsg('Please fill in all required fields.');
      setBookingStatus('error');
      return;
    }
    setBookingStatus('submitting');
    try {
      const res = await fetch((typeof window !== 'undefined' ? window.location.protocol + '//' : 'https://') + (typeof window !== 'undefined' ? window.location.host : 'way2vidyalaya.in') + `${API}/consultations/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingForm),
      });
      const data = await res.json();
      if (data.success) {
        setBookingStatus('success');
        setBookingMsg('Your consultation has been booked! We will contact you soon.');
        setBookingForm({ full_name: '', email: '', phone: '', preferred_date: '', preferred_time: '', topic: '', agreed: false });
      } else {
        setBookingStatus('error');
        setBookingMsg(data.message || 'Something went wrong.');
      }
    } catch {
      setBookingStatus('error');
      setBookingMsg('Network error. Please try again.');
    }
  };

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Universities', href: '/universities' },
    { label: 'AI Predictor', href: '/predictor' },
    { label: 'Compare', href: '/compare' },
    { label: 'Apply Now', href: '/apply' },
    { label: 'Track', href: '/track' },
    { label: 'How it Works', href: '/#how-it-works' },
  ];

  const isHome = pathname === '/';
  const forceDarkNav = false;

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: 10,
    border: '1px solid #e2e8f0', fontSize: 14, fontFamily: 'inherit',
    outline: 'none', transition: 'border-color 0.2s', background: '#fff', color: '#1e293b',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6,
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white" style={{
        borderBottom: '1px solid #e8ecf2',
        boxShadow: isScrolled ? '0 2px 16px rgba(0,0,0,0.06)' : '0 1px 4px rgba(0,0,0,0.03)',
        transition: 'box-shadow 0.3s ease',
      }}>
        {/* Desktop Container */}
        <div className="hidden desktop-flex" style={{ maxWidth: 1400, margin: '0 auto', padding: '0 20px', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}>
            <img src={logoUrl} alt="Way2Vidyalaya Logo" style={{ height: 52, width: 'auto', objectFit: 'contain', maxHeight: '100%' }} />
          </Link>

          {/* Desktop Nav */}
          <div className="desktop-nav" style={{ alignItems: 'center', gap: 2, display: 'flex' }}>
            {navLinks.map((item) => {
              const isHash = item.href.startsWith('/#');
              if (isHash) {
                return (
                  <a key={item.label} href={item.href}
                    style={{ color: '#3d4f6f', textDecoration: 'none', fontSize: 13, fontWeight: 500, padding: '6px 10px', borderRadius: 8, transition: 'all 0.2s', display: 'inline-block', whiteSpace: 'nowrap' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#1D5D9B'; e.currentTarget.style.background = '#f0f4f8'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#3d4f6f'; e.currentTarget.style.background = 'transparent'; }}
                    onClick={(e) => {
                      if (pathname === '/') {
                        e.preventDefault();
                        const el = document.getElementById(item.href.split('#')[1]);
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}>
                    {item.label}
                  </a>
                );
              }
              return (
                <Link key={item.label} href={item.href}
                  style={{ color: '#3d4f6f', textDecoration: 'none', fontSize: 13, fontWeight: 500, padding: '6px 10px', borderRadius: 8, transition: 'all 0.2s', display: 'inline-block', whiteSpace: 'nowrap' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#1D5D9B'; e.currentTarget.style.background = '#f0f4f8'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#3d4f6f'; e.currentTarget.style.background = 'transparent'; }}>
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link href={isLoggedIn ? '/cart' : '/login?redirect=/cart'} style={{ position: 'relative', width: 36, height: 36, borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3d4f6f', textDecoration: 'none', transition: 'all 0.2s', flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: -6, right: -6, minWidth: 18, height: 18, borderRadius: 9, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxShadow: '0 2px 8px rgba(29,93,155,0.4)', animation: 'pulse 2s infinite' }}>{cartCount}</span>
              )}
            </Link>

            <button onClick={() => { setShowBooking(true); setBookingStatus('idle'); setBookingMsg(''); }}
              style={{
                alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 8,
                background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: '#fff',
                border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 2px 12px rgba(29,93,155,0.35)', transition: 'all 0.3s',
                whiteSpace: 'nowrap', display: 'flex'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
              📞 Free Call
            </button>

            {/* Agent Portal Dropdown */}
            <div style={{ position: 'relative' }}
              onMouseEnter={() => setShowAgentDropdown(true)}
              onMouseLeave={() => setShowAgentDropdown(false)}
            >
              <button style={{
                color: '#3d4f6f', fontSize: 12, fontWeight: 600, padding: '7px 12px', borderRadius: 8,
                border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s', whiteSpace: 'nowrap',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.color = '#1D5D9B'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#3d4f6f'; }}
              >
                🤝 Campus Advisor
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
              {showAgentDropdown && (
                <div style={{ position: 'absolute', top: '100%', right: 0, paddingTop: 6, zIndex: 100 }}>
                  <div style={{
                    background: '#fff', borderRadius: 12, padding: 8,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #e8ecf2',
                    minWidth: 180, animation: 'slideDown 0.2s ease',
                  }}>
                    <Link href="/agent/login" style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8,
                      color: '#1e293b', textDecoration: 'none', fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f0f4f8'; e.currentTarget.style.color = '#1D5D9B'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1e293b'; }}
                      onClick={() => setShowAgentDropdown(false)}
                    >
                      🔐 Campus Advisor Login
                    </Link>
                    <Link href="/agent/register" style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8,
                      color: '#1e293b', textDecoration: 'none', fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f0f4f8'; e.currentTarget.style.color = '#1D5D9B'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1e293b'; }}
                      onClick={() => setShowAgentDropdown(false)}
                    >
                      📝 Campus Advisor Register
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {isLoggedIn ? (
              <Link href="/dashboard" style={{ color: '#3d4f6f', textDecoration: 'none', fontSize: 12, fontWeight: 600, padding: '7px 12px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', display: 'flex', whiteSpace: 'nowrap' }}>Dashboard</Link>
            ) : (
              <Link href="/login" style={{ color: '#3d4f6f', textDecoration: 'none', fontSize: 12, fontWeight: 600, padding: '7px 14px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', display: 'flex', whiteSpace: 'nowrap' }}>Login</Link>
            )}
          </div>
        </div>

        {/* Mobile Container */}
        <div className="flex desktop-hide" style={{ width: '100%', padding: '0 16px', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button onClick={() => setIsMobileOpen(true)} style={{ background: 'none', border: 'none', color: '#1e293b', padding: 0, display: 'flex', cursor: 'pointer' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <Link href="/" style={{ display: 'flex', alignItems: 'center' }}>
              <img src={logoUrl} alt="Way2Vidyalaya Logo" style={{ height: 44, width: 'auto', objectFit: 'contain' }} />
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link href="/universities" style={{ color: '#1e293b', display: 'flex' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </Link>
            <Link href={isLoggedIn ? '/cart' : '/login?redirect=/cart'} style={{ position: 'relative', color: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: -5, right: -8, minWidth: 16, height: 16, borderRadius: 8, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxShadow: '0 2px 8px rgba(29,93,155,0.4)' }}>{cartCount}</span>
              )}
            </Link>
            <Link href={isLoggedIn ? "/dashboard" : "/login"} style={{ color: '#1e293b', display: 'flex' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Sidebar */}
      {isMobileOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, bottom: 0, width: '85%', maxWidth: 360,
          background: '#ffffff', zIndex: 1001,
          boxShadow: '4px 0 24px rgba(0,0,0,0.15)',
          display: 'flex', flexDirection: 'column',
          animation: 'slideRight 0.3s ease',
        }}>
          {/* Top banner */}
          <div style={{ background: '#ffffff', borderBottom: '1px solid #e8ecf2', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
             <img src={logoUrl} style={{ height: 44, width: 'auto', objectFit: 'contain' }} alt="Logo" />
             <button onClick={() => setIsMobileOpen(false)} style={{ background: 'none', border: 'none', color: '#1e293b', cursor: 'pointer', display: 'flex' }}>
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
             </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {navLinks.map((item, idx) => {
              const isHash = item.href.startsWith('/#');
              const itemStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#0f172a', textDecoration: 'none', padding: '16px 24px', fontSize: 15, fontWeight: 700, borderBottom: '1px solid #f1f5f9' };
              
              const iconMap: Record<string, string> = {
                'Home': '🏠', 'Universities': '🏛️', 'AI Predictor': '🧠', 'Compare': '📊', 'Apply Now': '📝', 'Track': '🎯', 'How it Works': 'ℹ️'
              };

              const content = (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 20, width: 24, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9 }}>
                      {iconMap[item.label] || '🔗'}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </>
              );

              if (isHash) {
                return (
                  <a key={item.label} href={item.href} style={itemStyle}
                    onClick={(e) => {
                      if (pathname === '/') {
                        e.preventDefault();
                        const el = document.getElementById(item.href.split('#')[1]);
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                      setIsMobileOpen(false);
                    }}>
                    {content}
                  </a>
                );
              }
              return (
                <Link key={item.label} href={item.href} style={itemStyle} onClick={() => setIsMobileOpen(false)}>
                  {content}
                </Link>
              );
            })}

            {/* Agent Portal Section */}
            <div style={{ padding: '16px 24px 8px', borderTop: '1px solid #f1f5f9', marginTop: 4 }}>
              <div style={{ color: '#1D5D9B', fontSize: 12, fontWeight: 800, letterSpacing: 0.5, marginBottom: 12 }}>CAMPUS ADVISOR PORTAL</div>
            </div>
            <Link href="/agent/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#0f172a', textDecoration: 'none', padding: '14px 24px', fontSize: 15, fontWeight: 700, borderBottom: '1px solid #f1f5f9' }}
              onClick={() => setIsMobileOpen(false)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 20, width: 24, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🔐</span>
                <span>Campus Advisor Login</span>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </Link>

            
            <div style={{ margin: '30px 24px 20px' }}>
              <div style={{ color: '#4338ca', fontSize: 13, fontWeight: 800, marginTop: 10, marginBottom: 16, letterSpacing: 0.5 }}>CONNECT WITH US</div>
              <a href={`tel:${siteSettings.site_phone || '9100040866'}`} style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#0f172a', fontWeight: 700, textDecoration: 'none', marginBottom: 18, fontSize: 15 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                {siteSettings.site_phone || '9100040866'}
              </a>
              <a href={`mailto:${siteSettings.site_email || 'info@oxrich.com'}`} style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#0f172a', fontWeight: 700, textDecoration: 'none', marginBottom: 24, fontSize: 14 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4338ca" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                {siteSettings.site_email || 'info@oxrich.com'}
              </a>

              {/* Social icons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
                <a href={siteSettings.social_facebook || '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>
                <a href={siteSettings.social_instagram || '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#e1306c' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
                <a href={siteSettings.social_linkedin || '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#0a66c2' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></a>
              </div>
            </div>
            
            <div style={{ padding: '0 24px', paddingBottom: 32 }}>
              <button onClick={() => { setShowBooking(true); setBookingStatus('idle'); setBookingMsg(''); setIsMobileOpen(false); }}
                style={{ width: '100%', padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: '#fff', border: 'none', fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(29,93,155,0.3)', marginTop: 10 }}>
                📞 Book a Free Call
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Backdrop */}
      {isMobileOpen && <div onClick={() => setIsMobileOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, animation: 'fadeIn 0.3s ease' }} />}

      {/* ═══ Book a Free Call Modal ═══ */}
      {showBooking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          onClick={e => { if (e.target === e.currentTarget) setShowBooking(false); }}>
          {/* Backdrop */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />

          {/* Modal */}
          <div style={{
            position: 'relative', width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto',
            background: '#fff', borderRadius: 20, padding: 'clamp(24px, 4vw, 36px)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.2)', animation: 'slideUp 0.3s ease',
          }}>
            {/* Close btn */}
            <button onClick={() => setShowBooking(false)}
              style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: 8, border: 'none', background: '#f1f5f9', color: '#64748b', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              ✕
            </button>

            {bookingStatus === 'success' ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 20px' }}>✅</div>
                <h3 style={{ color: '#1e293b', fontSize: 20, fontWeight: 800, marginBottom: 12 }}>Booking Confirmed!</h3>
                <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>{bookingMsg}</p>
                <button onClick={() => setShowBooking(false)}
                  style={{ padding: '12px 32px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                  Close
                </button>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 6, paddingRight: 32 }}>Book a Free Consultation Call</h2>
                <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
                  Fill in your details and we&apos;ll schedule a call to discuss your university admission journey.
                </p>

                {bookingStatus === 'error' && bookingMsg && (
                  <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)', color: '#dc2626', fontSize: 13, marginBottom: 16, fontWeight: 500 }}>
                    ⚠️ {bookingMsg}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={labelStyle}>Full Name <span style={{ color: '#dc2626' }}>*</span></label>
                    <input style={inputStyle} placeholder="John Doe" value={bookingForm.full_name}
                      onChange={e => setBookingForm({ ...bookingForm, full_name: e.target.value })}
                      onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                      onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                  </div>
                  <div>
                    <label style={labelStyle}>Email Address <span style={{ color: '#dc2626' }}>*</span></label>
                    <input style={inputStyle} type="email" placeholder="john@example.com" value={bookingForm.email}
                      onChange={e => setBookingForm({ ...bookingForm, email: e.target.value })}
                      onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                      onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone Number <span style={{ color: '#dc2626' }}>*</span></label>
                    <input style={inputStyle} type="tel" placeholder="+91 90590 76627" value={bookingForm.phone}
                      onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })}
                      onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                      onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={labelStyle}>Preferred Date</label>
                      <input style={inputStyle} type="date" value={bookingForm.preferred_date}
                        onChange={e => setBookingForm({ ...bookingForm, preferred_date: e.target.value })}
                        onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                        onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                    </div>
                    <div>
                      <label style={labelStyle}>Preferred Time</label>
                      <input style={inputStyle} type="time" value={bookingForm.preferred_time}
                        onChange={e => setBookingForm({ ...bookingForm, preferred_time: e.target.value })}
                        onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                        onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>What would you like to discuss?</label>
                    <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                      placeholder="E.g., University selection, application process, admission requirements..."
                      value={bookingForm.topic}
                      onChange={e => setBookingForm({ ...bookingForm, topic: e.target.value })}
                      onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'}
                      onBlur={e => e.currentTarget.style.borderColor = '#e2e8f0'} />
                  </div>

                  {/* Terms & Conditions Checkbox */}
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginTop: 4 }}>
                    <input
                      type="checkbox"
                      checked={bookingForm.agreed}
                      onChange={e => setBookingForm({...bookingForm, agreed: e.target.checked})}
                      style={{ marginTop: 3, width: 16, height: 16, accentColor: '#1D5D9B', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <span style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
                      I agree and accept the{' '}
                      <a href="/terms" style={{ color: '#1D5D9B', textDecoration: 'underline', fontWeight: 600 }}>Terms & Conditions</a>{' '}
                      and{' '}
                      <a href="/privacy" style={{ color: '#1D5D9B', textDecoration: 'underline', fontWeight: 600 }}>Privacy Policy</a>.
                      I consent to being contacted regarding university admissions.
                    </span>
                  </label>

                  <button onClick={handleBookingSubmit} disabled={bookingStatus === 'submitting' || !bookingForm.agreed}
                    style={{
                      width: '100%', padding: '14px', borderRadius: 12, border: 'none',
                      background: (!bookingForm.agreed || bookingStatus === 'submitting') ? '#94a3b8' : 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
                      color: '#fff', fontSize: 15, fontWeight: 700, cursor: (bookingStatus === 'submitting' || !bookingForm.agreed) ? 'not-allowed' : 'pointer',
                      boxShadow: bookingForm.agreed ? '0 4px 16px rgba(29,93,155,0.3)' : 'none', transition: 'all 0.3s',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      opacity: (!bookingForm.agreed || bookingStatus === 'submitting') ? 0.7 : 1,
                    }}
                    onMouseEnter={e => { if (bookingStatus !== 'submitting' && bookingForm.agreed) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(29,93,155,0.4)'; } }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = bookingForm.agreed ? '0 4px 16px rgba(29,93,155,0.3)' : 'none'; }}>
                    {bookingStatus === 'submitting' ? (
                      <>⏳ Submitting...</>
                    ) : (
                      <>📞 Submit Booking Request</>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
