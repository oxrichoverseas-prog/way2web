'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';

export default function Footer() {
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API}/admin/settings/public`);
        const data = await res.json();
        if (data.success && data.data) setSiteSettings(data.data);
      } catch {}
    };
    fetchSettings();
  }, []);

  const contactEmail = siteSettings.site_email || 'info@oxrich.com';
  const contactPhone = siteSettings.site_phone || '+91 98765 43210';
  const contactAddress = siteSettings.site_address || 'Hyderabad, India';
  const logoUrl = siteSettings.site_logo ? `${API.replace('/api', '')}${siteSettings.site_logo}` : '/images/logo.png';

  const socialLinks = [
    { icon: '𝕏', label: 'Twitter', url: siteSettings.social_twitter || '#' },
    { icon: 'f', label: 'Facebook', url: siteSettings.social_facebook || '#' },
    { icon: 'in', label: 'LinkedIn', url: siteSettings.social_linkedin || '#' },
    { icon: '▶', label: 'YouTube', url: siteSettings.social_youtube || '#' },
  ];

  return (
    <footer style={{ background: 'var(--footer-bg)', borderTop: '1px solid var(--border-subtle)', paddingTop: 72, transition: 'background-color 0.4s ease', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative top line */}
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 300, height: 1, background: 'linear-gradient(to right, transparent, var(--primary), transparent)', opacity: 0.3 }} />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 48, marginBottom: 56 }}>
          {/* Brand */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <Link href="/" style={{ display: 'inline-block', textDecoration: 'none' }}>
                <img src={logoUrl} alt="Way2Vidyalaya Logo" style={{ height: 64, width: 'auto', objectFit: 'contain' }} />
              </Link>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8, marginBottom: 24, maxWidth: 280 }}>
              Your gateway to global education. All university applications under one roof. One application, multiple universities, endless possibilities.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {socialLinks.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                  style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-faint)', fontSize: 13, fontWeight: 700, transition: 'all 0.3s', textDecoration: 'none' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.color = 'var(--text-faint)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24 }}>Quick Links</h3>
            {['Study in India', 'Study Abroad', 'Universities', 'How It Works', 'About Us'].map((item) => (
              <Link key={item} href={item === 'Universities' ? '/universities' : item === 'About Us' ? '/about' : `/#${item.toLowerCase().replace(/\s/g, '-')}`}
                style={{ display: 'block', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14, padding: '7px 0', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--primary-light)'; e.currentTarget.style.paddingLeft = '6px'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.paddingLeft = '0px'; }}>
                {item}
              </Link>
            ))}
          </div>

          {/* Destinations */}
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24 }}>Destinations</h3>
            {[
              { flag: '🇺🇸', name: 'United States' },
              { flag: '🇬🇧', name: 'United Kingdom' },
              { flag: '🇨🇦', name: 'Canada' },
              { flag: '🇦🇺', name: 'Australia' },
              { flag: '🇩🇪', name: 'Germany' },
              { flag: '🇮🇳', name: 'India' },
            ].map((c) => (
              <Link key={c.name} href={`/universities?country=${c.name}`}
                style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14, padding: '7px 0', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--primary-light)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                <span style={{ fontSize: 15 }}>{c.flag}</span> {c.name}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24 }}>Get in Touch</h3>
            {[
              { icon: '✉️', text: contactEmail },
              { icon: '📞', text: contactPhone },
              { icon: '📍', text: contactAddress },
            ].map((item) => (
              <div key={item.icon} style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: 14, padding: '8px 0' }}>
                <span style={{ fontSize: 14 }}>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
            {/* Newsletter mini */}
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <input type="email" placeholder="Your email" style={{ flex: 1, padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }} />
                <button style={{ padding: '10px 14px', background: 'var(--gradient-primary)', border: 'none', borderRadius: 10, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 700, transition: 'transform 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>→</button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>© 2026 Way2Vidyalaya. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { label: 'Privacy Policy', href: '/privacy' },
              { label: 'Terms & Conditions', href: '/terms' },
              { label: 'Refund Policy', href: '/refund' },
            ].map((item) => (
              <Link key={item.label} href={item.href} style={{ color: 'var(--text-faint)', textDecoration: 'none', fontSize: 13, transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--primary-light)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-faint)'}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
