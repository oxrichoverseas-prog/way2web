'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';

/* ─── Animated Counter ─── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const duration = 2000;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <div ref={ref}>{count.toLocaleString()}{suffix}</div>;
}

/* ─── Data ─── */
const stats = [
  { value: 500, suffix: '+', label: 'Universities', icon: '🏛️', color: '#1D5D9B' },
  { value: 50, suffix: '+', label: 'Countries', icon: '🌍', color: '#DCA441' },
  { value: 10000, suffix: '+', label: 'Courses', icon: '📚', color: '#10b981' },
  { value: 50000, suffix: '+', label: 'Students Helped', icon: '🎓', color: '#a855f7' },
];

const values = [
  { icon: '🎯', title: 'Student-First Approach', desc: 'Every decision we make starts with one question: How does this help our students succeed? Your dreams drive our innovation.', color: '#1D5D9B' },
  { icon: '🤝', title: 'Trust & Transparency', desc: 'No hidden fees, no misleading promises. We provide genuine university information, transparent pricing, and honest counseling.', color: '#10b981' },
  { icon: '🌏', title: 'Global Access', desc: 'Education knows no boundaries. We connect students from every corner of India to top universities worldwide.', color: '#DCA441' },
  { icon: '⚡', title: 'Simplicity & Speed', desc: 'One application for multiple universities. We eliminate complexity so you can focus on what matters — your future.', color: '#a855f7' },
  { icon: '🏆', title: 'Excellence in Service', desc: 'From personalized counseling to document assistance, we provide end-to-end support throughout your admission journey.', color: '#ef4444' },
  { icon: '💡', title: 'Innovation', desc: 'We leverage technology to transform the traditional admission process into a seamless, modern digital experience.', color: '#06b6d4' },
];

const timeline = [
  { year: '2015', title: 'The Idea Was Born', desc: 'Founded with a vision to simplify university admissions for students across India and beyond.' },
  { year: '2024', title: 'Platform Launch', desc: 'Launched our platform with 100+ partner universities and an innovative single-application system.' },
  { year: '2025', title: 'Rapid Growth', desc: 'Expanded to 500+ universities across 50+ countries. Helped 50,000+ students find their dream university.' },
  { year: '2026', title: 'Going Global', desc: 'Introducing AI-powered university matching, scholarship finder, and multilingual support for students worldwide.' },
];

const team = [
  { name: 'Priya Reddy', role: 'Head of Counseling', avatar: 'PR', desc: 'Expert career counselor who has guided 5,000+ students to their dream universities.', color: '#a855f7' },
  { name: 'Rahul Sharma', role: 'CTO', avatar: 'RS', desc: 'Tech leader building scalable platforms that transform how students discover education.', color: '#10b981' },
  { name: 'Ananya Iyer', role: 'Head of Partnerships', avatar: 'AI', desc: 'Building relationships with top universities globally to expand student opportunities.', color: '#DCA441' },
];

const whyChoose = [
  { icon: '📝', title: 'One Application, Many Universities', desc: 'Fill a single master application form and apply to multiple universities simultaneously.' },
  { icon: '💰', title: 'Transparent & Affordable', desc: 'Know exactly what you pay. No hidden charges. Affordable application fees starting at just ₹500.' },
  { icon: '🔍', title: 'Smart University Matching', desc: 'Our intelligent system recommends the best universities based on your academic profile and preferences.' },
  { icon: '📱', title: 'Real-Time Tracking', desc: 'Track every application status in real-time. Get instant WhatsApp notifications on updates.' },
  { icon: '🎓', title: 'Expert Counseling', desc: 'Get free guidance from experienced counselors who understand the admission landscape.' },
  { icon: '📄', title: 'Document Assistance', desc: 'We help you prepare and organize all required documents for a smooth application process.' },
];

export default function AboutPage() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background-color 0.4s ease' }}>
      <Navbar />

      {/* ═══════ HERO SECTION ═══════ */}
      <section style={{ position: 'relative', overflow: 'hidden', paddingTop: 80 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #050816 0%, #0c1426 40%, #1a2744 70%, #1D5D9B 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />
        <div className="orb animate-float" style={{ top: 60, left: '5%', width: 500, height: 500, background: 'rgba(29, 93, 155, 0.12)' }} />
        <div className="orb animate-float-slow" style={{ bottom: 40, right: '5%', width: 600, height: 600, background: 'rgba(220, 164, 65, 0.08)', animationDelay: '4s' }} />

        <div style={{ position: 'relative', zIndex: 10, maxWidth: 900, margin: '0 auto', padding: '80px 24px 100px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 20px', borderRadius: 50, background: 'rgba(29,93,155,0.08)', border: '1px solid rgba(29,93,155,0.15)', marginBottom: 32, backdropFilter: 'blur(10px)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 10px rgba(74,222,128,0.5)' }} />
            <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 600, letterSpacing: 0.3 }}>About Way2Vidyalaya</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: 24, letterSpacing: -1.5 }}>
            Simplifying University<br />
            <span className="gradient-text" style={{ display: 'inline-block', paddingBottom: 4 }}>Admissions for Everyone</span>
          </h1>

          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'rgba(255,255,255,0.65)', maxWidth: 650, margin: '0 auto 40px', lineHeight: 1.8 }}>
            Way2Vidyalaya is India's leading university application platform. We believe every student deserves access to quality education — and the process to get there should be simple, transparent, and affordable.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link href="/apply" className="btn-primary" style={{ padding: '16px 36px', fontSize: 15 }}>
              Apply Now
              <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
            <Link href="/universities" className="btn-secondary" style={{ padding: '16px 36px', fontSize: 15 }}>Browse Universities</Link>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(to top, var(--bg-primary), transparent)' }} />
      </section>

      {/* ═══════ STATS BAR ═══════ */}
      <section style={{ padding: '60px 0 80px', position: 'relative' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20 }}>
            {stats.map(s => (
              <div key={s.label} className="glass-card" style={{ textAlign: 'center', padding: '28px 20px', borderRadius: 20, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${s.color}, transparent)` }} />
                <span style={{ fontSize: 28, display: 'block', marginBottom: 10 }}>{s.icon}</span>
                <div style={{ fontSize: 32, fontWeight: 800, color: s.color, lineHeight: 1.1 }}>
                  <Counter target={s.value} suffix={s.suffix} />
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ OUR STORY ═══════ */}
      <section style={{ padding: '60px 0 100px', position: 'relative' }}>
        <div className="orb" style={{ bottom: 0, right: 0, width: 400, height: 400, background: 'var(--hero-blob-2)' }} />
        <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 60, alignItems: 'center' }}>
            {/* Text */}
            <div>
              <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Our Story</span>
              <h2 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, marginBottom: 20, letterSpacing: -0.5, lineHeight: 1.15 }}>
                Born from a Student's<br /><span style={{ color: 'var(--primary)' }}>Frustration</span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.85, fontSize: 15 }}>
                  Every year, millions of students in India face the overwhelming challenge of applying to universities. Filling out multiple application forms, tracking deadlines across different portals, and navigating complex admission processes — it's exhausting and confusing.
                </p>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.85, fontSize: 15 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Way2Vidyalaya was born to change that.</strong> We created a single platform where students can discover, compare, and apply to hundreds of universities — all with one master application form.
                </p>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.85, fontSize: 15 }}>
                  Our mission is simple: <strong style={{ color: '#DCA441' }}>Make quality education accessible for every student, regardless of their background or location.</strong> Whether you're from a metro city or a small town, Way2Vidyalaya is your bridge to the university of your dreams.
                </p>
              </div>
            </div>

            {/* Mission & Vision Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="glass-card gradient-border" style={{ padding: '32px', borderRadius: 20, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #1D5D9B, #3A7BB6)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(29,93,155,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, border: '1px solid rgba(29,93,155,0.15)' }}>🎯</div>
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: 22 }}>Our Mission</h3>
                </div>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: 15 }}>
                  To democratize higher education access by connecting students to the right universities through a seamless, transparent, and technology-driven platform. One application — unlimited possibilities.
                </p>
              </div>

              <div className="glass-card gradient-border" style={{ padding: '32px', borderRadius: 20, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #DCA441, #E5B869)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(220,164,65,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, border: '1px solid rgba(220,164,65,0.15)' }}>🔭</div>
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: 22 }}>Our Vision</h3>
                </div>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: 15 }}>
                  To become the world's most trusted university application platform — empowering 10 million students by 2030 to discover, apply, and secure admissions at top universities globally.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ WHY CHOOSE US ═══════ */}
      <section style={{ padding: '80px 0 100px', position: 'relative' }}>
        <div className="orb" style={{ top: '50%', left: 0, width: 400, height: 400, background: 'var(--hero-blob-1)' }} />
        <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Why Way2Vidyalaya</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Why Students Choose Us</h2>
            <div className="section-line" />
            <p style={{ color: 'var(--text-muted)', marginTop: 20, maxWidth: 550, margin: '20px auto 0', fontSize: 15, lineHeight: 1.7 }}>We&apos;re not just another education portal. Here&apos;s what makes Way2Vidyalaya different.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {whyChoose.map((item, i) => (
              <div key={item.title} className="glass-card gradient-border" style={{ padding: 28, position: 'relative', overflow: 'hidden', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(29,93,155,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'var(--gradient-glow)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(29,93,155,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(29,93,155,0.12)', fontSize: 22 }}>{item.icon}</div>
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 17 }}>{item.title}</h3>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.75, paddingLeft: 62 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ OUR VALUES ═══════ */}
      <section style={{ padding: '80px 0 100px', position: 'relative' }}>
        <div className="orb" style={{ top: 0, right: 0, width: 500, height: 500, background: 'var(--hero-blob-3)' }} />
        <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>What Drives Us</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Our Core Values</h2>
            <div className="section-line" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {values.map(v => (
              <div key={v.title} className="glass-card" style={{ padding: 28, borderRadius: 20, position: 'relative', overflow: 'hidden', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${v.color}18`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${v.color}, transparent)` }} />
                <div style={{ width: 52, height: 52, borderRadius: 16, background: `${v.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 18, border: `1px solid ${v.color}20` }}>{v.icon}</div>
                <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 18, marginBottom: 10 }}>{v.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.75 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ OUR JOURNEY ═══════ */}
      <section style={{ padding: '80px 0 100px', position: 'relative' }}>
        <div style={{ position: 'relative', maxWidth: 800, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Our Journey</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>The Way2Vidyalaya Story</h2>
            <div className="section-line" />
          </div>

          <div style={{ position: 'relative' }}>
            {/* Vertical Line */}
            <div style={{ position: 'absolute', left: 24, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--primary), rgba(29,93,155,0.1))', borderRadius: 2 }} />

            {timeline.map((item, i) => (
              <div key={item.year} style={{ display: 'flex', gap: 32, marginBottom: i < timeline.length - 1 ? 40 : 0, position: 'relative' }}>
                {/* Dot */}
                <div style={{ width: 50, minWidth: 50, display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', background: i === timeline.length - 1 ? 'var(--gradient-primary)' : 'var(--bg-card)',
                    border: `3px solid ${i === timeline.length - 1 ? '#1D5D9B' : 'rgba(29,93,155,0.3)'}`,
                    boxShadow: i === timeline.length - 1 ? '0 0 20px rgba(29,93,155,0.4)' : 'none',
                    marginTop: 6
                  }} />
                </div>
                {/* Content */}
                <div className="glass-card" style={{ flex: 1, padding: 24, borderRadius: 16 }}>
                  <span style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 800, letterSpacing: 1 }}>{item.year}</span>
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 18, marginTop: 6, marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ FOUNDER & CEO ═══════ */}
      <section style={{ padding: '60px 0 40px', position: 'relative' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', position: 'relative' }}>
            
            {/* Image Side */}
            <div style={{ flex: '1 1 350px', maxWidth: 400, position: 'relative', minHeight: 400, borderRight: '1px solid #f1f5f9' }}>
              <img src="/images/founder.png" alt="Mr. Pudi Venkata Mahesh" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>

            {/* Content Side */}
            <div style={{ flex: '1 1 500px', padding: 'clamp(24px, 4vw, 40px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ color: '#1D5D9B', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, textAlign: 'center' }}>Message From The Founder</h2>
              <span style={{ fontSize: 50, color: '#1D5D9B', opacity: 0.1, position: 'absolute', top: 20, left: 20, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: '#64748b', fontSize: 13, lineHeight: 1.7, position: 'relative', zIndex: 1, paddingLeft: 10 }}>
                <p>
                  <strong style={{ color: '#1e293b', fontSize: 20, display: 'block', marginBottom: 2 }}>Mr. Pudi Venkata Mahesh</strong>
                  <span style={{ color: '#1D5D9B', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Founder & Visionary, Way2Vidyalaya</span>
                </p>
                <p>
                  Way2Vidyalaya is the realization of a lifelong dream for Mr. Pudi Venkata Mahesh, a leader whose career is defined by a profound commitment to educational excellence and student empowerment. With extensive experience as the Head of Admissions for several prestigious universities, Mr. PV Mahesh has been a pivotal force in guiding thousands of students toward successful placements in leading institutions across India and around the globe.
                </p>
                <div>
                  <strong style={{ color: '#1e293b' }}>A Proven Leader & Award-Winning Entrepreneur</strong><br/>
                  Mr. PV Mahesh’s visionary approach and impact on the educational landscape were formally recognized when he was honored with the prestigious Young Entrepreneur Award in 2021 by the National Foundation for Entrepreneurship Development (NFED). His leadership extends into the international corporate sector, having served as the Managing Director for a prominent USA-based software and staffing firm. This global perspective allows him to infuse Way2Vidyalaya with professional excellence, high-level strategy, and a deep understanding of the evolving global job market.
                </div>
                <div>
                  <strong style={{ color: '#1e293b' }}>Philanthropy and Social Responsibility</strong><br/>
                  At the heart of Mr. Mahesh’s work is a selfless dedication to social welfare. He believes that financial barriers should never stand in the way of talent. To turn this belief into action, he personally contributes over ₹50 lakhs annually toward scholarships and financial aid, ensuring that underprivileged and gifted students have the resources they need to thrive.
                </div>
                <div>
                  <strong style={{ color: '#1e293b' }}>A Journey Guided by Faith</strong><br/>
                  Mr. Mahesh attributes his professional heights and the success of Way2Vidyalaya to his spiritual foundation. As a devoted follower of Lord Sai Baba, he credits his achievements to divine blessings and the principles of "Shraddha" (Faith) and "Saburi" (Patience). He views his work not merely as a business, but as a sacred mission to serve others. This spiritual grounding ensures that Way2Vidyalaya operates with the highest level of integrity, compassion, and transparency.
                </div>
                
                <div style={{ padding: '16px 20px', background: '#1D5D9B', borderRadius: 14, borderLeft: '4px solid #DCA441', color: '#fff', fontStyle: 'italic', marginTop: 8, fontWeight: 500, boxShadow: '0 8px 20px rgba(29,93,155,0.15)', fontSize: 13 }}>
                  "At Way2Vidyalaya, we believe that education is not just about admission; it is about inspiring dreams, empowering futures, and creating the leaders of tomorrow."
                </div>
              </div>

              {/* Accent Ribbons on bottom right corner (absolute) */}
              <div style={{ position: 'absolute', bottom: -5, right: -5, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0 }}>
                <div style={{ width: 120, height: 12, background: '#1D5D9B' }} />
                <div style={{ width: 80, height: 12, background: '#DCA441', marginRight: 30 }} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════ CO-FOUNDER ═══════ */}
      <section style={{ padding: '0px 0 60px', position: 'relative' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', position: 'relative' }}>
            
            {/* Image Side */}
            <div style={{ flex: '1 1 350px', maxWidth: 400, position: 'relative', minHeight: 400, borderLeft: '1px solid #f1f5f9' }}>
              <img src="/images/cofounder.jpg" alt="Ms. Samineni Aswani" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>

            {/* Content Side */}
            <div style={{ flex: '1 1 500px', padding: 'clamp(24px, 4vw, 40px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ color: '#DCA441', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, textAlign: 'center' }}>Message From Our Co-Founder</h2>
              <span style={{ fontSize: 50, color: '#DCA441', opacity: 0.1, position: 'absolute', top: 20, right: 20, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: '#64748b', fontSize: 13, lineHeight: 1.7, position: 'relative', zIndex: 1, paddingRight: 10 }}>
                <p>
                  <strong style={{ color: '#1e293b', fontSize: 20, display: 'block', marginBottom: 2 }}>Ms. Samineni Aswani</strong>
                  <span style={{ color: '#DCA441', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Co-Founder, Way2Vidyalaya</span><br/>
                  <span style={{ color: '#94a3b8', fontSize: 11, fontStyle: 'italic' }}>W/O Mr PV Mahesh garu</span>
                </p>
                <p>
                  "At Way2Vidyalaya, our mission has always been rooted in a simple but powerful belief: every student deserves a clear path to a bright future. As Co-Founder, I am deeply honored to be part of a journey that transforms lives through the power of education."
                </p>
                <p>
                  "Education is more than just a degree; it is the foundation of self-belief and the key to unlocking one’s true potential. My focus is to ensure that every student who walks through our doors feels heard, supported, and empowered. We are not just providing admissions; we are providing a support system that stays with you until your goals are realized."
                </p>
                <p>
                  "Working alongside my husband and our dedicated team, we have built Way2Vidyalaya on a foundation of trust, transparency, and family values. We treat every student’s dream as if it were our own, offering personalized mentorship to navigate the complexities of modern education with ease."
                </p>
                <p>
                  "Our commitment to you is unwavering. We will continue to open doors to world-class opportunities and provide the honest guidance you need to succeed. Your journey is our priority, and your success is our greatest reward."
                </p>
                
                <div style={{ padding: '16px 20px', background: '#DCA441', borderRadius: 14, borderLeft: '4px solid #1D5D9B', color: '#fff', fontStyle: 'italic', marginTop: 8, fontWeight: 500, boxShadow: '0 8px 20px rgba(220,164,65,0.2)', fontSize: 13 }}>
                  "Let us build your future, together.<br/>
                  Empowering minds, one student at a time."
                </div>
              </div>

              {/* Accent Ribbons on bottom left corner (absolute) */}
              <div style={{ position: 'absolute', bottom: -5, left: -5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0 }}>
                <div style={{ width: 120, height: 12, background: '#DCA441' }} />
                <div style={{ width: 80, height: 12, background: '#1D5D9B', marginLeft: 30 }} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════ CO-FOUNDER 2 (SURESH) ═══════ */}
      <section style={{ padding: '0px 0 60px', position: 'relative' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', position: 'relative' }}>
            
            {/* Image Side */}
            <div style={{ flex: '1 1 350px', maxWidth: 400, position: 'relative', minHeight: 400, borderRight: '1px solid #f1f5f9' }}>
              <img src="/images/suresh.jpg" alt="Mr. Suresh Kotapati" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>

            {/* Content Side */}
            <div style={{ flex: '1 1 500px', padding: 'clamp(24px, 4vw, 40px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ color: '#6366f1', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, textAlign: 'center' }}>Leading the Future of Education</h2>
              <span style={{ fontSize: 50, color: '#6366f1', opacity: 0.1, position: 'absolute', top: 20, left: 20, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: '#64748b', fontSize: 13, lineHeight: 1.7, position: 'relative', zIndex: 1, paddingLeft: 10 }}>
                <p>
                  <strong style={{ color: '#1e293b', fontSize: 20, display: 'block', marginBottom: 2 }}>Mr. Suresh Kotapati</strong>
                  <span style={{ color: '#6366f1', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Co-Founder, Way2Vidyalaya</span>
                </p>
                <p>
                  As Co-Founder and Visionary, Suresh Kotapati is dedicated to redefining the admissions landscape. His focus is on bridging the gap between student ambition and global opportunity. By integrating modern innovation with honest mentorship, Suresh ensures Way2Vidyalaya isn't just a Edutech Platform, but a launchpad for the next generation of leaders.
                </p>
                
                <div style={{ padding: '16px 20px', background: '#6366f1', borderRadius: 14, borderLeft: '4px solid #DCA441', color: '#fff', fontStyle: 'italic', marginTop: 8, fontWeight: 500, boxShadow: '0 8px 20px rgba(99,102,241,0.15)', fontSize: 13 }}>
                  "Your ambition deserves a global stage, and we are here to build it."
                </div>
              </div>

              {/* Accent Ribbons on bottom right corner (absolute) */}
              <div style={{ position: 'absolute', bottom: -5, right: -5, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0 }}>
                <div style={{ width: 120, height: 12, background: '#6366f1' }} />
                <div style={{ width: 100, height: 12, background: '#DCA441', marginRight: 20 }} />
              </div>
            </div>

          </div>
        </div>
      </section>
      {/* ═══════ DIRECTOR (SUDHEER) ═══════ */}
      <section style={{ padding: '0px 0 60px', position: 'relative' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', position: 'relative' }}>
            
            {/* Image Side */}
            <div style={{ flex: '1 1 350px', maxWidth: 400, position: 'relative', minHeight: 400, borderLeft: '1px solid #f1f5f9' }}>
              <img src="/images/sudheer.jpg" alt="Mr. Sudheer Kothamasu" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>

            {/* Content Side */}
            <div style={{ flex: '1 1 500px', padding: 'clamp(24px, 4vw, 40px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ color: '#0d9488', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, textAlign: 'center' }}>Expertise & Integrity</h2>
              <span style={{ fontSize: 50, color: '#0d9488', opacity: 0.1, position: 'absolute', top: 20, right: 20, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: '#64748b', fontSize: 13, lineHeight: 1.7, position: 'relative', zIndex: 1, paddingRight: 10 }}>
                <p>
                  <strong style={{ color: '#1e293b', fontSize: 20, display: 'block', marginBottom: 2 }}>Mr. Sudheer Kothamasu</strong>
                  <span style={{ color: '#0d9488', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Director – Admissions & University Relations</span><br/>
                  <span style={{ color: '#94a3b8', fontSize: 11, fontStyle: 'italic' }}>MBA - Liverpool, UK</span>
                </p>
                <p>
                  With over 22 years of leadership as an Admissions Director across India’s top engineering colleges and an MBA from Liverpool, UK, Sudheer Kothamasu brings unparalleled expertise to Way2Vidyalaya.
                </p>
                <p>
                  Known for his unwavering integrity, Sudheer operates on a simple principle: <strong style={{color: '#1e293b'}}>A promise made is a promise kept.</strong> He leverages his deep-rooted university relations to ensure every student receives honest, high-caliber guidance that stands the test of time.
                </p>
                
                <div style={{ padding: '16px 20px', background: '#0d9488', borderRadius: 14, borderLeft: '4px solid #DCA441', color: '#fff', fontStyle: 'italic', marginTop: 8, fontWeight: 500, boxShadow: '0 8px 20px rgba(13,148,136,0.15)', fontSize: 13 }}>
                  "Honest guidance is the cornerstone of a successful educational journey."
                </div>
              </div>

              {/* Accent Ribbons on bottom left corner (absolute) */}
              <div style={{ position: 'absolute', bottom: -5, left: -5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0 }}>
                <div style={{ width: 120, height: 12, background: '#0d9488' }} />
                <div style={{ width: 100, height: 12, background: '#DCA441', marginLeft: 20 }} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════ HEAD OF OPERATIONS (KISHORE) ═══════ */}
      <section style={{ padding: '0px 0 60px', position: 'relative' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', position: 'relative' }}>
            
            {/* Image Side */}
            <div style={{ flex: '1 1 350px', maxWidth: 400, position: 'relative', minHeight: 400, borderRight: '1px solid #f1f5f9' }}>
              <img src="/images/kishore.jpg" alt="Mr. Kishore P" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>

            {/* Content Side */}
            <div style={{ flex: '1 1 500px', padding: 'clamp(24px, 4vw, 40px)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 style={{ color: '#8b5cf6', fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, textAlign: 'center' }}>The Architect of Student Success</h2>
              <span style={{ fontSize: 50, color: '#8b5cf6', opacity: 0.1, position: 'absolute', top: 20, left: 20, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</span>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: '#64748b', fontSize: 13, lineHeight: 1.7, position: 'relative', zIndex: 1, paddingLeft: 10 }}>
                <p>
                  <strong style={{ color: '#1e293b', fontSize: 20, display: 'block', marginBottom: 2 }}>Mr. Kishore P</strong>
                  <span style={{ color: '#8b5cf6', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Head of Student Operations, Way2Vidyalaya</span>
                </p>
                <p>
                  Kishore P leads our student operations with a singular focus: ensuring every student’s transition from aspiration to admission is seamless, transparent, and stress-free. As the Head of Student Operations, Kishore bridges the gap between complex university requirements and the unique goals of every applicant.
                </p>
                <p>
                  With a deep understanding of academic workflows and a heart for student welfare, he oversees the end-to-end journey of our candidates. From meticulous documentation to real-time support, Kishore ensures that our promise of excellence is delivered at every touchpoint.
                </p>
                
                <div style={{ padding: '16px 20px', background: '#8b5cf6', borderRadius: 14, borderLeft: '4px solid #DCA441', color: '#fff', fontStyle: 'italic', marginTop: 8, fontWeight: 500, boxShadow: '0 8px 20px rgba(139,92,246,0.15)', fontSize: 13 }}>
                  "We don't just process applications; we nurture futures."
                </div>
              </div>

              {/* Accent Ribbons on bottom right corner (absolute) */}
              <div style={{ position: 'absolute', bottom: -5, right: -5, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0 }}>
                <div style={{ width: 120, height: 12, background: '#8b5cf6' }} />
                <div style={{ width: 80, height: 12, background: '#DCA441', marginRight: 30 }} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════ TEAM ═══════ */}
      <section style={{ padding: '80px 0 100px', position: 'relative' }}>
        <div className="orb" style={{ bottom: 0, left: '20%', width: 400, height: 400, background: 'var(--hero-blob-1)' }} />
        <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Our Team</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Meet the People Behind Way2Vidyalaya</h2>
            <div className="section-line" />
            <p style={{ color: 'var(--text-muted)', marginTop: 20, maxWidth: 550, margin: '20px auto 0', fontSize: 15, lineHeight: 1.7 }}>A passionate team of educators, technologists, and counselors working together to transform university admissions.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {team.map(member => (
              <div key={member.name} className="glass-card gradient-border" style={{ padding: '32px 24px', textAlign: 'center', borderRadius: 20, position: 'relative', overflow: 'hidden', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 16px 48px ${member.color}15`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${member.color}, transparent)` }} />
                <div style={{
                  width: 72, height: 72, borderRadius: 22, background: `linear-gradient(135deg, ${member.color}, ${member.color}aa)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 800, color: '#fff',
                  margin: '0 auto 18px', boxShadow: `0 8px 24px ${member.color}35`,
                }}>{member.avatar}</div>
                <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{member.name}</h3>
                <span style={{ color: member.color, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 14 }}>{member.role}</span>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7 }}>{member.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ CONTACT / CTA ═══════ */}
      <section style={{ padding: '60px 0 100px', position: 'relative' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.1), rgba(6,182,212,0.06))' }} />
            <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, background: 'var(--hero-blob-1)', borderRadius: '50%', filter: 'blur(120px)' }} />
            <div style={{ position: 'absolute', bottom: -100, left: -100, width: 400, height: 400, background: 'var(--hero-blob-2)', borderRadius: '50%', filter: 'blur(120px)' }} />

            <div className="gradient-border" style={{ position: 'relative', borderRadius: 28, padding: 'clamp(36px, 6vw, 72px)', textAlign: 'center', background: 'var(--bg-card)', backdropFilter: 'blur(24px)' }}>
              <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 200, height: 1, background: 'linear-gradient(to right, transparent, var(--primary), transparent)' }} />

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 50, background: 'rgba(99,102,241,0.08)', marginBottom: 28, border: '1px solid rgba(99,102,241,0.15)' }}>
                <span style={{ fontSize: 14 }}>💬</span>
                <span style={{ color: 'var(--primary-light)', fontSize: 12, fontWeight: 600 }}>Get in Touch</span>
              </div>

              <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16, letterSpacing: -0.5, lineHeight: 1.15 }}>
                Have Questions?<br /><span className="gradient-text">We&apos;re Here to Help</span>
              </h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px', fontSize: 15, lineHeight: 1.7 }}>
                Whether you need help with applications, have questions about universities, or just want to chat about your education goals — our team is ready.
              </p>

              {/* Contact Info */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 36, flexWrap: 'wrap' }}>
                {[
                  { icon: '✉️', label: 'Email', value: 'info@way2vidyalaya.com' },
                  { icon: '📞', label: 'Phone', value: '+91 98765 43210' },
                  { icon: '📍', label: 'Location', value: 'Hyderabad, India' },
                ].map(c => (
                  <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{c.icon}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ color: 'var(--text-faint)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>{c.label}</div>
                      <div style={{ color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}>{c.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
                <Link href="/apply" className="btn-primary" style={{ padding: '16px 36px', fontSize: 15 }}>
                  Start Your Application
                  <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </Link>
                <a href="https://wa.me/919876543210?text=Hi%2C%20I%20have%20a%20question%20about%20Way2Vidyalaya" target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '16px 36px', background: 'linear-gradient(135deg, #25d366, #128c7e)', color: '#fff', borderRadius: 14, fontSize: 15, fontWeight: 700, textDecoration: 'none', boxShadow: '0 4px 16px rgba(37,211,102,0.3)', transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,211,102,0.4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,211,102,0.3)'; }}>
                  💬 WhatsApp Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
