'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { universityApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

/* ─── Static Data ─── */
const steps = [
  { num: '01', title: 'Create Account', desc: 'Sign up in 30 seconds with your email or Google. Complete your academic profile with grades and preferences.', icon: '👤', color: '#1D5D9B' },
  { num: '02', title: 'Browse & Discover', desc: 'Explore 500+ universities across 50 countries. Filter by ranking, course, fees, and more.', icon: '🔍', color: '#3A7BB6' },
  { num: '03', title: 'Add to Apply', desc: 'Select multiple universities and add them to your application cart — just like shopping for education.', icon: '🛒', color: '#DCA441' },
  { num: '04', title: 'Single Application', desc: 'Fill one unified application form that works for all selected universities. No repetitive work.', icon: '📝', color: '#5A95CB' },
  { num: '05', title: 'Pay Securely', desc: 'Pay application fees via Razorpay or Stripe. Transparent pricing with no hidden charges.', icon: '💳', color: '#DCA441' },
  { num: '06', title: 'Track & Get Admitted', desc: 'Monitor every application in real-time. Receive instant notifications on status updates.', icon: '🎯', color: '#10b981' },
];

const testimonialData = [
  { name: 'Priya Sharma', role: 'B.Tech CS at VIT Vellore', text: 'Way2Vidyalaya made it so easy to find and apply to multiple universities. I got into my dream college without any hassle!', rating: 5, avatar: 'PS' },
  { name: 'Rahul Patel', role: 'B.Tech ECE at SRM IST', text: 'The comparison feature helped me choose between top universities. SRM was the perfect fit for me. Highly recommend!', rating: 5, avatar: 'RP' },
  { name: 'Ananya Reddy', role: 'B.Tech AI at Amrita', text: 'I saved so much time applying through one platform. The entire process from browsing to admission was seamless!', rating: 5, avatar: 'AR' },
  { name: 'Karthik Suresh', role: 'B.Tech ME at BITS Pilani', text: 'Excellent platform with genuine university information. The placement details helped me make an informed decision.', rating: 4, avatar: 'KS' },
  { name: 'Sneha Gupta', role: 'B.Tech IT at KIIT', text: 'Applied to 5 universities with a single application! The scholarship information was a game-changer for me.', rating: 5, avatar: 'SG' },
  { name: 'Mohammed Irfan', role: 'B.Tech CSE at Manipal', text: 'Good filters, comprehensive course information, and transparent pricing. What more could you ask for?', rating: 4, avatar: 'MI' },
];

const partners = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple', 'Tesla', 'Netflix', 'Spotify'];

const stateFlags: Record<string, string> = { India: '🇮🇳', USA: '🇺🇸', 'United States': '🇺🇸', UK: '🇬🇧', 'United Kingdom': '🇬🇧', Canada: '🇨🇦', Australia: '🇦🇺', Germany: '🇩🇪', 'New Zealand': '🇳🇿', Singapore: '🇸🇬' };
const countryImageMap: Record<string, string> = { India: 'in', USA: 'us', 'United States': 'us', UK: 'uk', 'United Kingdom': 'uk', Canada: 'ca', Australia: 'au', Germany: 'de', 'New Zealand': 'nz', Singapore: 'sg' };
const stateColors = ['#1D5D9B', '#3A7BB6', '#DCA441', '#5A95CB', '#E5B869', '#14426E', '#ef4444', '#ec4899'];

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, suffix = '' }: { target: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const numTarget = parseInt(target.replace(/[^0-9]/g, ''));

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const duration = 2000;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * numTarget));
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
  }, [numTarget]);

  return <div ref={ref}>{count.toLocaleString()}{suffix}</div>;
}

/* ─── ClientOnlyTimestamp ─── */
function ClientOnlyTimestamp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <div style={{ display: 'none' }}>CACHED_TIME: {new Date().toISOString()}</div>;
}

/* ─── Page ─── */
export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedFee, setSelectedFee] = useState('');
  const [selectedStream, setSelectedStream] = useState('');
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [featuredUniversities, setFeaturedUniversities] = useState<any[]>([]);
  const [scrollUniversities, setScrollUniversities] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const testimonials = testimonialData;

  const [bookingForm, setBookingForm] = useState({
    name: '', email: '', phone: '', date: '', time: '', topic: '', agreed: false
  });
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.name || !bookingForm.email || !bookingForm.phone) return;
    setBookingStatus('submitting');
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';
      const res = await fetch(`${API}/consultations/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: bookingForm.name,
          email: bookingForm.email,
          phone: bookingForm.phone,
          preferred_date: bookingForm.date,
          preferred_time: bookingForm.time,
          topic: bookingForm.topic,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBookingStatus('success');
        setBookingForm({ name: '', email: '', phone: '', date: '', time: '', topic: '', agreed: false });
      } else {
        setBookingStatus('idle');
        alert(data.message || 'Failed to submit. Please try again.');
      }
    } catch {
      setBookingStatus('idle');
      alert('Network error. Please try again.');
    }
  };

  const getYouTubeID = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const [heroSlides, setHeroSlides] = useState<string[]>([
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=2049&auto=format&fit=crop'
  ]);
  const [heroVideoUrl, setHeroVideoUrl] = useState<string>('');

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, scrollRes, countriesRes, settingsRes] = await Promise.all([
          universityApi.getFeatured(),
          universityApi.getAll('scroll=true&limit=20'),
          universityApi.getCountries(),
          fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api'}/admin/settings/public`).then(r => r.json()).catch(() => ({}))
        ]);
        if (featuredRes?.data) setFeaturedUniversities(featuredRes.data);
        if (scrollRes?.data?.universities) {
          // If we have fewer than 10, duplicate them to make a smooth infinite scroll loop
          let scrolls = scrollRes.data.universities;
          if (scrolls.length > 0 && scrolls.length < 10) scrolls = [...scrolls, ...scrolls, ...scrolls];
          setScrollUniversities(scrolls);
        } else if (Array.isArray(scrollRes?.data)) {
          let scrolls = scrollRes.data;
          if (scrolls.length > 0 && scrolls.length < 10) scrolls = [...scrolls, ...scrolls, ...scrolls];
          setScrollUniversities(scrolls);
        }
        if (countriesRes?.data) {
          const mapped = countriesRes.data.map((c: any, i: number) => ({
            name: c.country,
            flag: stateFlags[c.country] || '🌍',
            universities: c.count || c.dataValues?.count || 0,
            color: stateColors[i % stateColors.length],
            image: `/images/countries/${countryImageMap[c.country] || c.country?.toLowerCase()}.png`
          }));
          setCountries(mapped);
        }
        if (settingsRes?.data) {
          if (settingsRes.data.hero_video_url) {
            setHeroVideoUrl(settingsRes.data.hero_video_url);
          }
          if (settingsRes.data.hero_sliders) {
            try {
              const parsed = JSON.parse(settingsRes.data.hero_sliders);
              if (Array.isArray(parsed) && parsed.length > 0) {
                const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api').replace('/api', '');
                setHeroSlides(parsed.map(url => url.startsWith('http') ? url : `${API_BASE}${url}`));
              }
            } catch(e) {}
          }
        }
      } catch (err) {
        console.error('Failed to fetch homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (testimonials.length === 0) return;
    const timer = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 5000);
    const slideTimer = setInterval(() => setActiveSlide(p => (p + 1) % heroSlides.length), 6000);
    return () => {
      clearInterval(timer);
      clearInterval(slideTimer);
    };
  }, [testimonials.length, heroSlides.length]);

  return (
    <main style={{ minHeight: '100vh', background: '#ffffff', transition: 'background-color 0.4s ease' }}>
      <Navbar />

      <ClientOnlyTimestamp />



      {/* ═══════════ HERO SECTION ═══════════ */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        
        {heroVideoUrl && getYouTubeID(heroVideoUrl) ? (
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}>
            <iframe
              src={`https://www.youtube.com/embed/${getYouTubeID(heroVideoUrl)}?autoplay=1&mute=1&loop=1&playlist=${getYouTubeID(heroVideoUrl)}&controls=0&showinfo=0&rel=0&playsinline=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="autoplay; muted; loop; playsinline; encrypted-media"
              style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '100vw', height: '56.25vw',
                minHeight: '100vh', minWidth: '177.77vh',
                pointerEvents: 'none'
              }}
            />
          </div>
        ) : (
          <>
            {/* Dynamic Background Slider */}
            {heroSlides.map((slide, index) => (
              <div 
                key={index}
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: `url('${slide}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: activeSlide === index ? 1 : 0,
                  transition: 'opacity 1.5s ease-in-out, transform 10s ease-out',
                  transform: activeSlide === index ? 'scale(1)' : 'scale(1.05)',
                  zIndex: 0
                }}
              />
            ))}
          </>
        )}

        {/* Premium Light Glass Overlay - more transparent to show image */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95) 0%, rgba(255, 255, 255, 0.8) 50%, rgba(255, 255, 255, 0.3) 100%)', backdropFilter: 'blur(6px)', zIndex: 1 }} />


        {/* Floating glow orbs for premium feel */}
        <div className="orb animate-float" style={{ top: '10%', left: '10%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(29, 93, 155, 0.3) 0%, transparent 70%)', zIndex: 2 }} />
        <div className="orb animate-float-slow" style={{ bottom: '20%', right: '10%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(220, 164, 65, 0.2) 0%, transparent 70%)', animationDelay: '2s', zIndex: 2 }} />

        {/* Slider Indicators (hide if video is playing) */}
        {!(heroVideoUrl && getYouTubeID(heroVideoUrl)) && (
          <div style={{ position: 'absolute', bottom: 30, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12, zIndex: 10 }}>
            {heroSlides.map((_, i) => (
              <button key={i} onClick={() => setActiveSlide(i)} 
                      style={{ width: activeSlide === i ? 40 : 12, height: 6, borderRadius: 10, background: activeSlide === i ? '#DCA441' : 'rgba(255,255,255,0.3)', border: 'none', cursor: 'pointer', transition: 'all 0.5s cubic-bezier(0.2, 1, 0.3, 1)', boxShadow: activeSlide === i ? '0 0 10px rgba(220,164,65,0.5)' : 'none' }} />
            ))}
          </div>
        )}

        <div className="w-full max-w-[1280px] mx-auto relative z-10 px-5 pt-24 pb-16 sm:pt-[120px] sm:pb-[80px] sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-[60px] items-center lg:items-start text-center lg:text-left">
            
            {/* LEFT: Text Content */}
            <div className="max-w-[760px] mx-auto lg:mx-0 flex flex-col items-center lg:items-start">
              {/* Main Heading */}
              <h1 className="animate-fade-in-up delay-100" style={{ fontSize: 'clamp(2rem, 5.5vw, 4.2rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, marginBottom: 20, letterSpacing: -1, textShadow: '0 8px 24px rgba(0,0,0,0.04)' }}>
                One Application <br className="block sm:hidden" />
                <span className="hidden sm:inline"> </span>
                <span style={{ 
                  display: 'inline-block', marginTop: 4,
                  background: 'linear-gradient(135deg, #1D5D9B, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 4px 12px rgba(29,93,155,0.15))'
                }}>Apply to Multiple</span>
                <br />
                <span style={{ 
                  display: 'inline-block',
                  color: '#d97706', textShadow: '0 8px 24px rgba(217,119,6,0.15)'
                }}>Universities</span>
              </h1>

              {/* Subtitle */}
              <p className="animate-fade-in-up delay-200" style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.2rem)', color: '#475569', maxWidth: 520, lineHeight: 1.7, fontWeight: 500, marginBottom: 28 }}>
                Your global education journey starts here. Browse 500+ universities, add to cart, fill one form, and track your applications in real-time.
              </p>

              {/* Stats (in original CTA pill style) */}
              <div className="animate-fade-in-up delay-300 grid grid-cols-3 gap-2 sm:gap-3 mb-0 sm:mb-10 w-full" style={{ maxWidth: 700 }}>
                {[
                  { value: '500', suffix: '+', label: 'Universities', icon: '🏛️' },
                  { value: '50', suffix: '+', label: 'Countries', icon: '🌍' },
                  { value: '50000', suffix: '+', label: 'Students', icon: '🎓' },
                ].map((stat, i) => (
                  <div key={stat.label} style={{ 
                    padding: 'clamp(10px, 2.5vw, 14px) clamp(8px, 2vw, 14px)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.9)',
                    background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)',
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                    boxShadow: '0 10px 30px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,0.8)',
                    transformStyle: 'preserve-3d', perspective: '1000px',
                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    minWidth: 0, overflow: 'hidden'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.95)'; e.currentTarget.style.transform = 'translateY(-8px) rotateX(8deg) rotateY(-8deg)'; e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.boxShadow = '20px 20px 40px rgba(0,0,0,0.08), inset 0 2px 0 rgba(255,255,255,0.9)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.75)'; e.currentTarget.style.transform = 'translateY(0) rotateX(0) rotateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.9)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,0.8)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(2px, 1vw, 6px)', color: '#0f172a', fontSize: 'clamp(13px, 3.5vw, 18px)', fontWeight: 800, marginBottom: 4, lineHeight: 1.2, whiteSpace: 'nowrap', transform: 'translateZ(20px)' }}>
                      <span style={{ fontSize: 'clamp(14px, 4vw, 20px)' }}>{stat.icon}</span> 
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </div>
                    <div style={{ color: '#475569', fontSize: 'clamp(10px, 2.5vw, 12px)', fontWeight: 500, lineHeight: 1.4, whiteSpace: 'nowrap', transform: 'translateZ(10px)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Old Search Bar Removed */}
            </div>

            {/* RIGHT: Stats Cards + Floating Elements */}
            <div className="animate-fade-in-up delay-300 flex flex-col gap-5 mt-0 lg:mt-0 relative">
              {/* CTA Buttons (in original Stats square style) */}
              <div className="grid grid-cols-2 gap-5">
                {/* Explore Card */}
                <Link href="/universities" className={`animate-fade-in-up delay-400`} style={{ 
                  textAlign: 'center', padding: '28px 16px', borderRadius: 24, 
                  background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  cursor: 'pointer', boxShadow: '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)',
                  transformStyle: 'preserve-3d', perspective: '1000px', textDecoration: 'none'
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-10px) rotateX(6deg) rotateY(-6deg)'; e.currentTarget.style.borderColor = '#1D5D9B'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.boxShadow = `0 20px 50px rgba(29,93,155,0.15), inset 0 2px 0 rgba(255,255,255,1)`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) rotateX(0) rotateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.9)'; e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)'; }}
                >
                  <span style={{ fontSize: 36, display: 'block', marginBottom: 12, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))', transform: 'translateZ(30px)', transition: 'transform 0.4s' }}>🎓</span>
                  <div style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, transform: 'translateZ(20px)' }}>
                    Explore
                  </div>
                  <div style={{ color: '#1D5D9B', fontSize: 12, marginTop: 10, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', transform: 'translateZ(10px)' }}>Universities</div>
                </Link>

                {/* Compare Card */}
                <Link href="/compare" className={`animate-fade-in-up delay-500`} style={{ 
                  textAlign: 'center', padding: '28px 16px', borderRadius: 24, 
                  background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  cursor: 'pointer', boxShadow: '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)',
                  transformStyle: 'preserve-3d', perspective: '1000px', textDecoration: 'none'
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-10px) rotateX(6deg) rotateY(6deg)'; e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.boxShadow = `0 20px 50px rgba(99,102,241,0.15), inset 0 2px 0 rgba(255,255,255,1)`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) rotateX(0) rotateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.9)'; e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)'; }}
                >
                  <span style={{ fontSize: 36, display: 'block', marginBottom: 12, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))', transform: 'translateZ(30px)', transition: 'transform 0.4s' }}>⚖️</span>
                  <div style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, transform: 'translateZ(20px)' }}>
                    Compare
                  </div>
                  <div style={{ color: '#6366f1', fontSize: 12, marginTop: 10, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', transform: 'translateZ(10px)' }}>Universities</div>
                </Link>

                {/* Apply Now Card */}
                <Link href="/apply" className={`animate-fade-in-up delay-600`} style={{ 
                  textAlign: 'center', padding: '28px 16px', borderRadius: 24, 
                  background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  cursor: 'pointer', boxShadow: '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)',
                  transformStyle: 'preserve-3d', perspective: '1000px', textDecoration: 'none'
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-10px) rotateX(-6deg) rotateY(-6deg)'; e.currentTarget.style.borderColor = '#f59e0b'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.boxShadow = `0 20px 50px rgba(245,158,11,0.15), inset 0 2px 0 rgba(255,255,255,1)`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) rotateX(0) rotateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.9)'; e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)'; }}
                >
                  <span style={{ fontSize: 36, display: 'block', marginBottom: 12, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))', transform: 'translateZ(30px)', transition: 'transform 0.4s' }}>📝</span>
                  <div style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, transform: 'translateZ(20px)' }}>
                    Apply Now
                  </div>
                  <div style={{ color: '#f59e0b', fontSize: 12, marginTop: 10, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', transform: 'translateZ(10px)' }}>Start Application</div>
                </Link>

                {/* AI Predictor Card */}
                <Link href="/ai-predictor" className={`animate-fade-in-up delay-700`} style={{ 
                  textAlign: 'center', padding: '28px 16px', borderRadius: 24, 
                  background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  cursor: 'pointer', boxShadow: '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)',
                  transformStyle: 'preserve-3d', perspective: '1000px', textDecoration: 'none'
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-10px) rotateX(-6deg) rotateY(6deg)'; e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.boxShadow = `0 20px 50px rgba(16,185,129,0.15), inset 0 2px 0 rgba(255,255,255,1)`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) rotateX(0) rotateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.9)'; e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(31,38,135,0.07), inset 0 2px 0 rgba(255,255,255,1)'; }}
                >
                  <span style={{ fontSize: 36, display: 'block', marginBottom: 12, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))', transform: 'translateZ(30px)', transition: 'transform 0.4s' }}>🤖</span>
                  <div style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', fontWeight: 900, color: '#0f172a', lineHeight: 1.1, transform: 'translateZ(20px)' }}>
                    AI Predictor
                  </div>
                  <div style={{ color: '#10b981', fontSize: 12, marginTop: 10, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', transform: 'translateZ(10px)' }}>Find your best fit</div>
                </Link>
              </div>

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

              {/* Search Bar moved to bottom */}
            </div>
          </div>

          {/* Advanced Search Bar (Centered Full Width) */}
          <div className="animate-fade-in-up delay-800 w-full max-w-[900px] mx-auto mt-12 lg:mt-16" style={{
            background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', 
            borderRadius: 24, padding: '24px', border: '1px solid rgba(255,255,255,0.9)',
            boxShadow: '0 10px 40px rgba(31,38,135,0.07)'
          }}>
            {/* Dropdowns Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              {/* States */}
              <div style={{ position: 'relative' }}>
                <select value={selectedState} onChange={e => setSelectedState(e.target.value)} style={{ width: '100%', appearance: 'none', padding: '12px 16px', borderRadius: 14, border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 14, fontWeight: 600, outline: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                  <option value="">All States</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Telangana">Telangana</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                </select>
                <svg style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#94a3b8', pointerEvents: 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>

              {/* Fees */}
              <div style={{ position: 'relative' }}>
                <select value={selectedFee} onChange={e => setSelectedFee(e.target.value)} style={{ width: '100%', appearance: 'none', padding: '12px 16px', borderRadius: 14, border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 14, fontWeight: 600, outline: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                  <option value="">Fees Range</option>
                  <option value="0-100000">Under ₹1 Lakh</option>
                  <option value="100000-500000">₹1L - ₹5L</option>
                  <option value="500000-1000000">₹5L - ₹10L</option>
                  <option value="1000000-">Above ₹10L</option>
                </select>
                <svg style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#94a3b8', pointerEvents: 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>

              {/* Streams */}
              <div style={{ position: 'relative' }}>
                <select value={selectedStream} onChange={e => setSelectedStream(e.target.value)} style={{ width: '100%', appearance: 'none', padding: '12px 16px', borderRadius: 14, border: '1px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 14, fontWeight: 600, outline: 'none', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                  <option value="">All Streams</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Management">Management</option>
                  <option value="Medical">Medical</option>
                  <option value="Arts">Arts</option>
                  <option value="Science">Science</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Law">Law</option>
                  <option value="Design">Design</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Computer Applications">Computer Applications</option>
                </select>
                <svg style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#94a3b8', pointerEvents: 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
            {/* Search Input */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <svg style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', width: 22, height: 22, color: '#1D5D9B' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search universities (e.g., VIT, Amrita, SRM...)" 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const params = new URLSearchParams();
                    if (searchQuery) params.append('search', searchQuery);
                    if (selectedState) params.append('state', selectedState);
                    if (selectedFee) params.append('fee', selectedFee);
                    if (selectedStream) params.append('course', selectedStream);
                    window.location.href = `/universities?${params.toString()}`;
                  }
                }}
                style={{
                  width: '100%', padding: '16px 20px 16px 54px', borderRadius: 50,
                  border: '2px solid #f97316', background: '#fff', color: '#1e293b',
                  fontSize: 15, fontWeight: 500, outline: 'none',
                  boxShadow: '0 4px 15px rgba(249,115,22,0.15)'
                }} 
              />
              <Link href={`/universities?${new URLSearchParams({ ...(searchQuery && { search: searchQuery }), ...(selectedState && { state: selectedState }), ...(selectedFee && { fee: selectedFee }), ...(selectedStream && { course: selectedStream }) }).toString()}`} style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                padding: '10px 24px', background: '#f97316', color: 'white',
                borderRadius: 50, fontWeight: 700, fontSize: 14, textDecoration: 'none',
                transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(249,115,22,0.3)'
              }}>
                Search
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom transparent gradient fade to blend with next section */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 160, background: 'linear-gradient(to top, var(--bg-default, #ffffff), transparent)', zIndex: 5 }} />
      </section>

      {/* ═══════════ UNIVERSITY SCROLL LOGOS ═══════════ */}
      {scrollUniversities.length > 0 && (
        <div style={{ background: '#fff', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '24px 0', overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 80, background: 'linear-gradient(to right, #fff, transparent)', zIndex: 2 }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 80, background: 'linear-gradient(to left, #fff, transparent)', zIndex: 2 }} />
          <style>{`
            @keyframes marqueeScroll {
              0% { transform: translateX(0); }
              100% { transform: translateX(calc(-200px * ${scrollUniversities.length / 2})); }
            }
          `}</style>
          <div style={{ display: 'flex', width: 'fit-content', animation: 'marqueeScroll 25s linear infinite', gap: 40, alignItems: 'center' }}
               onMouseEnter={e => e.currentTarget.style.animationPlayState = 'paused'}
               onMouseLeave={e => e.currentTarget.style.animationPlayState = 'running'}
          >
            {[...scrollUniversities, ...scrollUniversities].map((u, i) => (
              <Link key={`${u.id}-${i}`} href={`/universities/${u.slug}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  width: 140, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 1, transition: 'all 0.3s', cursor: 'pointer'
                }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = '0.9'; e.currentTarget.style.transform = 'scale(1)'; }}
                  title={u.name}
                >
                  {u.logo ? (
                    <img src={u.logo.startsWith('http') ? u.logo : `${process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api'}`.replace('/api', '') + u.logo} alt={u.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  ) : (
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#334155', textAlign: 'center' }}>{u.name}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ FEATURED UNIVERSITIES ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }}>
        <div className="orb" style={{ bottom: 0, left: 0, width: 500, height: 500, background: 'var(--hero-blob-1)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Top Institutions</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Featured Universities</h2>
            <div className="section-line" />
            <p style={{ color: 'var(--text-muted)', marginTop: 20, maxWidth: 500, margin: '20px auto 0', fontSize: 15, lineHeight: 1.7 }}>World-class institutions hand-picked for excellence and global reputation.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass-card" style={{ overflow: 'hidden', minHeight: 380 }}>
                  <div style={{ height: 160, background: 'var(--stat-bg)', animation: 'pulse 1.5s infinite' }} />
                  <div style={{ padding: 22 }}>
                    <div style={{ height: 14, background: 'var(--stat-bg)', borderRadius: 6, marginBottom: 12, width: '60%', animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 20, background: 'var(--stat-bg)', borderRadius: 6, marginBottom: 16, animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 80, background: 'var(--stat-bg)', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />
                  </div>
                </div>
              ))
            ) : featuredUniversities.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 60 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>No featured universities available yet.</p>
              </div>
            ) : (
              featuredUniversities.map((uni) => {
                const coursesArr = uni.courses?.slice(0, 4) || [];
                const feeDisplay = uni.application_fee ? `₹${Number(uni.application_fee).toLocaleString()}` : 'N/A';
                const tuitionDisplay = uni.tuition_fee_min ? `₹${(Number(uni.tuition_fee_min) / 100000).toFixed(1)}L` : 'N/A';
                const acceptDisplay = uni.acceptance_rate ? `${uni.acceptance_rate}%` : 'N/A';
                return (
                <div key={uni.id} className="glass-card gradient-border" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  {/* Header */}
                  <div style={{ height: 160, position: 'relative', overflow: 'hidden', background: '#fff', zIndex: 1 }}>
                    {uni.logo ? (
                      <img src={uni.logo} alt={uni.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 16 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; const fallback = (e.target as HTMLImageElement).parentElement?.querySelector('.logo-fallback') as HTMLElement; if(fallback) fallback.style.display = 'flex'; }} />
                    ) : null}
                    <div className="logo-fallback" style={{ width: '100%', height: '100%', display: uni.logo ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', position: uni.logo ? 'absolute' : 'relative', top: 0, left: 0, background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))' }}>
                      <span style={{ fontSize: 56, opacity: 0.3 }}>🏛️</span>
                    </div>
                    <span style={{ position: 'absolute', top: 12, right: 12, padding: '4px 10px', borderRadius: 8, background: 'rgba(245,158,11,0.85)', color: 'white', fontSize: 10, fontWeight: 700, letterSpacing: 0.5, backdropFilter: 'blur(4px)' }}>FEATURED</span>
                    {uni.naac_rating && <span style={{ position: 'absolute', top: 12, left: 12, padding: '4px 10px', borderRadius: 8, background: 'rgba(16,185,129,0.85)', color: 'white', fontSize: 10, fontWeight: 700, backdropFilter: 'blur(4px)' }}>NAAC {uni.naac_rating}</span>}
                  </div>

                  {/* Body */}
                  <div style={{ padding: '20px 22px', flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      {uni.ranking && <span className="badge badge-primary" style={{ fontSize: 11, padding: '3px 10px' }}>#{uni.ranking} NIRF</span>}
                      <span style={{ color: 'var(--text-faint)', fontSize: 12 }}>🇮🇳 {uni.city}, {uni.state}</span>
                    </div>

                    <Link href={`/universities/${uni.slug}`} style={{ textDecoration: 'none' }}>
                      <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 17, marginBottom: 10, cursor: 'pointer', transition: 'color 0.2s', lineHeight: 1.3 }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}>{uni.name}</h3>
                    </Link>

                    {/* Courses Removed */}

                    {/* Fee Grid */}
                    <div style={{ display: 'flex', gap: 4, marginBottom: 16, padding: '12px 8px', borderRadius: 14, background: 'var(--stat-bg)', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ fontSize: 9, color: 'var(--text-faint)', marginBottom: 2, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.3 }}>App Fee</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--secondary)' }}>{feeDisplay}</div>
                      </div>
                      <div style={{ flex: 1, textAlign: 'center', borderLeft: '1px solid var(--border-subtle)', borderRight: '1px solid var(--border-subtle)', padding: '0 4px' }}>
                        <div style={{ fontSize: 9, color: 'var(--text-faint)', marginBottom: 2, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.3 }}>Tuition</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--primary-light)' }}>{tuitionDisplay}</div>
                      </div>
                      <div style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ fontSize: 9, color: 'var(--text-faint)', marginBottom: 2, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.3 }}>Accept</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--success)' }}>{acceptDisplay}</div>
                      </div>
                    </div>

                    {/* Package Grid */}
                    {(uni.highest_package || uni.average_package || uni.lowest_package) && (
                      <div style={{ display: 'flex', gap: 4, marginBottom: 16, padding: 10, borderRadius: 10, background: 'linear-gradient(135deg, rgba(139,92,246,0.04), rgba(99,102,241,0.04))', border: '1px solid rgba(139,92,246,0.08)' }}>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 9, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.2 }}>Highest Pkg</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed' }}>{uni.highest_package || 'N/A'}</div>
                        </div>
                        <div style={{ flex: 1, textAlign: 'center', borderLeft: '1px solid rgba(139,92,246,0.12)', borderRight: '1px solid rgba(139,92,246,0.12)', padding: '0 2px' }}>
                          <div style={{ fontSize: 9, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.2 }}>Avg Pkg</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed' }}>{uni.average_package || 'N/A'}</div>
                        </div>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 9, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.2 }}>Lowest Pkg</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed' }}>{uni.lowest_package || 'N/A'}</div>
                        </div>
                      </div>
                    )}

                    {/* WhatsApp Direct Apply Button */}
                    <a href={`https://wa.me/919999999999?text=${encodeURIComponent(`I want to apply to ${uni.name} directly.`)}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '10px', borderRadius: 12, background: '#25D366', color: 'white', fontSize: 13, fontWeight: 700, textDecoration: 'none', marginBottom: 12, transition: 'all 0.3s', boxShadow: '0 4px 12px rgba(37,211,102,0.2)' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z"/>
                      </svg>
                      Direct Apply via WhatsApp
                    </a>

                    {/* Action Buttons */}
                    <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => {
                          const token = localStorage.getItem('token');
                          if (!token) {
                            if (window.confirm('Please Sign In or Sign Up to add universities to your application. Click OK to login.')) {
                              window.location.href = '/login';
                            }
                            return;
                          }
                          const cart = JSON.parse(localStorage.getItem('w2v_cart') || '[]');
                          const cartData = JSON.parse(localStorage.getItem('w2v_cart_data') || '[]');
                          if (!cart.includes(uni.id)) {
                            cart.push(uni.id);
                            cartData.push({ id: String(uni.id), name: uni.name, country: uni.country || 'India', fee: Number(uni.application_fee) || 50, currency: 'USD', course: coursesArr[0]?.name || 'General' });
                            localStorage.setItem('w2v_cart', JSON.stringify(cart));
                            localStorage.setItem('w2v_cart_data', JSON.stringify(cartData));
                            window.dispatchEvent(new Event('cartUpdated'));
                          }
                          const btn = document.getElementById(`cart-btn-${uni.id}`);
                          if (btn) { btn.textContent = '✓ Added!'; btn.style.background = 'rgba(5,150,105,0.12)'; btn.style.color = '#059669'; btn.style.borderColor = 'rgba(5,150,105,0.2)'; setTimeout(() => { btn.textContent = '🛒 Add to Apply'; btn.style.background = ''; btn.style.color = ''; btn.style.borderColor = ''; }, 2000); }
                        }}
                        id={`cart-btn-${uni.id}`}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px', borderRadius: 12, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', color: 'var(--primary-light)', fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.3s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.15)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.08)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.15)'; }}
                      >
                        🛒 Add to Apply
                      </button>
                      <Link href={`/universities/${uni.slug}`}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '11px', borderRadius: 12, background: 'var(--gradient-primary)', border: '1px solid transparent', color: 'white', fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.3s', boxShadow: '0 4px 12px rgba(29,93,155,0.2)' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(29,93,155,0.3)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(29,93,155,0.2)'; }}
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
                );
              })
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Link href="/universities" className="btn-primary" style={{ padding: '16px 36px', fontSize: 15 }}>
              View All Universities
              <svg style={{ width: 18, height: 18 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ FIND YOUR PERFECT UNIVERSITY ═══════════ */}
      <section style={{ padding: '50px 0 40px', position: 'relative' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 900, color: '#0f172a', letterSpacing: -0.5, marginBottom: 8 }}>
              Find Your Perfect University
            </h2>
            <p style={{ color: '#64748b', fontSize: 15, maxWidth: 500, margin: '0 auto' }}>
              Everything you need to start your education journey — explore, compare, and apply in one place.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 max-w-[1100px] mx-auto">
            {[
              { icon: '🎓', title: 'Explore Universities', desc: 'Browse 500+ colleges & courses', href: '/universities', color: '#1D5D9B', gradient: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' },
              { icon: '⚖️', title: 'Compare Universities', desc: 'Compare fees, rankings & more', href: '/compare', color: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
              { icon: '📝', title: 'Apply Now', desc: 'One application, multiple colleges', href: '/apply', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
              { icon: '🧠', title: 'AI Predictor', desc: 'Find your best college match', href: '/predictor', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
              { icon: '🤝', title: 'Campus Advisor', desc: 'Partner with us', href: '/agent/login', color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' },
            ].map((item, i) => (
              <Link key={item.title} href={item.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: '24px 12px', borderRadius: 16, background: '#fff',
                  border: '1px solid #f1f5f9', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10,
                  height: '100%',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = item.color; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = '#f1f5f9'; }}
                >
                  <div style={{
                    width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: item.gradient, fontSize: 22, boxShadow: `0 4px 16px ${item.color}30`, flexShrink: 0
                  }}>{item.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', lineHeight: 1.2 }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>{item.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>



      {/* ═══════════ BROWSE BY STATE ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }}>
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Browse by State</span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Find Universities in Your State</h2>
            <div className="section-line" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
            {[
              { name: 'Tamil Nadu', emoji: '🏛️', count: '47+', color: '#ef4444' },
              { name: 'Karnataka', emoji: '🌿', count: '25+', color: '#10b981' },
              { name: 'Andhra Pradesh', emoji: '⭐', count: '15+', color: '#f59e0b' },
              { name: 'Maharashtra', emoji: '🏙️', count: '12+', color: '#6366f1' },
              { name: 'Uttar Pradesh', emoji: '🕌', count: '10+', color: '#a855f7' },
              { name: 'Gujarat', emoji: '🦁', count: '8+', color: '#06b6d4' },
              { name: 'Punjab', emoji: '🌾', count: '8+', color: '#ec4899' },
              { name: 'Rajasthan', emoji: '🏰', count: '6+', color: '#f97316' },
              { name: 'Odisha', emoji: '🛕', count: '5+', color: '#14b8a6' },
              { name: 'Telangana', emoji: '💎', count: '5+', color: '#8b5cf6' },
              { name: 'Haryana', emoji: '🌾', count: '4+', color: '#84cc16' },
              { name: 'Uttarakhand', emoji: '🏔️', count: '3+', color: '#0ea5e9' },
            ].map(s => (
              <Link key={s.name} href={`/universities?state=${encodeURIComponent(s.name)}`}
                className="group"
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 10px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', textDecoration: 'none', transition: 'all 0.3s', cursor: 'pointer', overflow: 'hidden' }}
                onMouseEnter={e => { e.currentTarget.style.background = `${s.color}15`; e.currentTarget.style.borderColor = `${s.color}40`; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 4px 16px ${s.color}20`; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>{s.emoji}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
                  <div style={{ color: s.color, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>{s.count} Unis</div>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href="/universities" style={{ color: 'var(--primary)', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
              View All States →
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ POPULAR COUNTRIES ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }} id="study-abroad">
        <div className="orb" style={{ top: 0, right: 0, width: 400, height: 400, background: 'var(--hero-blob-2)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Explore Destinations</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>Study Across the Globe</h2>
            <div className="section-line" />
            <p style={{ color: 'var(--text-muted)', marginTop: 20, maxWidth: 500, margin: '20px auto 0', fontSize: 15, lineHeight: 1.7 }}>Choose from the world&apos;s top education destinations. Each country offers unique opportunities.</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 24 }}>
            {countries.map((country, i) => (
              <Link key={country.name} href={`/universities?country=${country.name}`}
                className="glass-card gradient-border"
                style={{
                  padding: 0, textAlign: 'center', cursor: 'pointer', textDecoration: 'none',
                  position: 'relative', overflow: 'hidden', width: 220, minWidth: 200,
                  borderRadius: 20, transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px) scale(1.03)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(29,93,155,0.18), 0 0 30px rgba(99,102,241,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = ''; }}
              >
                {/* Top accent bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${country.color}, transparent)`, opacity: 0.7, zIndex: 2, borderRadius: '20px 20px 0 0' }} />
                
                {/* Image section */}
                <div style={{ height: 130, backgroundImage: `url('${country.image}')`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.05), rgba(0,0,0,0.55))' }} />
                  {/* Flag */}
                  <span style={{ position: 'absolute', top: 12, right: 12, fontSize: 28, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.5))' }}>{country.flag}</span>
                  {/* University count badge */}
                  <div style={{
                    position: 'absolute', bottom: 12, left: 12,
                    padding: '4px 12px', borderRadius: 20,
                    background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    color: 'white', fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    🏛️ {country.universities}+ Universities
                  </div>
                </div>
                
                {/* Info section */}
                <div style={{ padding: '18px 16px 22px' }}>
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{country.name}</h3>
                  <p style={{ color: country.color, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    Explore Programs →
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* View All Link */}
          {countries.length > 0 && (
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link href="/universities" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                color: 'var(--primary)', fontSize: 15, fontWeight: 700,
                textDecoration: 'none', padding: '12px 28px', borderRadius: 14,
                border: '1px solid var(--border-accent)', background: 'var(--stat-bg)',
                transition: 'all 0.3s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(29,93,155,0.25)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--stat-bg)'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                View All Countries
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════ COMPARE TOOL CTA ═══════════ */}
      <section style={{ padding: '40px 0', position: 'relative' }}>
        <div className="orb" style={{ top: '20%', left: '10%', width: 500, height: 500, background: 'rgba(58,123,182,0.06)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div className="glass-card gradient-border" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="responsive-grid-1" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1.2fr)', gap: 0 }}>
              
              {/* Text Side */}
              <div style={{ padding: 'clamp(30px, 5vw, 60px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 16 }}>Make the Right Choice</span>
                <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 20, letterSpacing: -0.5, lineHeight: 1.15 }}>
                  Confused? <br />
                  <span style={{ color: 'var(--primary-light)' }}>Compare Universities</span> Side by Side.
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 16, lineHeight: 1.7, marginBottom: 32 }}>
                  Stop juggling multiple tabs. Use our intelligent compare tool to evaluate universities based on tuition fees, placement rates, rankings, acceptances rates, and campus facilities in a single customizable view.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 36 }}>
                  {[
                    { label: 'Fees & Costs', icon: '💰' },
                    { label: 'Campus Life', icon: '🏛️' },
                    { label: 'Placements', icon: '📈' },
                    { label: 'Global Ranking', icon: '⭐' },
                  ].map((item) => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: 'var(--stat-bg)', fontSize: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>{item.icon}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>{item.label}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <Link href="/compare" className="btn-primary" style={{ padding: '16px 36px', fontSize: 15, boxShadow: '0 8px 24px rgba(29,93,155,0.2)' }}>
                    Try Compare Tool
                    <svg style={{ width: 18, height: 18 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                  </Link>
                </div>
              </div>

              {/* Graphic Side */}
              <div className="hidden sm:flex" style={{ background: 'linear-gradient(135deg, rgba(29,93,155,0.06), rgba(220,164,65,0.08))', padding: 'clamp(30px, 5vw, 60px)', position: 'relative', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 1, background: 'linear-gradient(to bottom, transparent, var(--border-accent), transparent)' }} />
                
                {/* Mockup comparing two cards */}
                <div style={{ width: '100%', maxWidth: 400, position: 'relative' }}>
                  {/* Card 1 */}
                  <div style={{ position: 'absolute', top: -70, left: 0, right: 40, padding: 20, borderRadius: 16, background: 'var(--bg-card)', boxShadow: '0 12px 40px rgba(0,0,0,0.08)', border: '1px solid var(--border-subtle)', transform: 'rotate(-4deg)', zIndex: 2 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏛️</div>
                      <div>
                         <div style={{ height: 8, width: 80, background: 'var(--text-faint)', borderRadius: 4, marginBottom: 6, opacity: 0.5 }} />
                         <div style={{ height: 6, width: 120, background: 'var(--border-primary)', borderRadius: 3 }} />
                      </div>
                    </div>
                    <div style={{ height: 2, background: 'var(--bg-tertiary)', margin: '14px 0', opacity: 0.5 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tuition</span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>$12,000</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rank</span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>#45</span></div>
                  </div>

                  {/* VS circle */}
                  <div style={{ position: 'absolute', top: 0, left: '50%', marginLeft: -18, width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, border: '3px solid var(--bg-card)', zIndex: 4, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>VS</div>

                  {/* Card 2 */}
                  <div style={{ position: 'relative', top: 40, left: 40, right: 0, padding: 20, borderRadius: 16, background: 'var(--bg-card)', boxShadow: '0 20px 50px rgba(0,0,0,0.12)', border: '1px solid var(--border-subtle)', transform: 'rotate(2deg)', zIndex: 3 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏰</div>
                      <div>
                         <div style={{ height: 8, width: 90, background: 'var(--text-faint)', borderRadius: 4, marginBottom: 6, opacity: 0.5 }} />
                         <div style={{ height: 6, width: 100, background: 'var(--border-primary)', borderRadius: 3 }} />
                      </div>
                    </div>
                    <div style={{ height: 2, background: 'var(--bg-tertiary)', margin: '14px 0', opacity: 0.5 }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tuition</span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>$18,500</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rank</span><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>#12</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }} id="how-it-works">
        <div className="orb" style={{ top: '50%', right: 0, width: 400, height: 400, background: 'var(--hero-blob-3)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Simple Process</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>How It Works</h2>
            <div className="section-line" />
            <p style={{ color: 'var(--text-muted)', marginTop: 20, maxWidth: 500, margin: '20px auto 0', fontSize: 15, lineHeight: 1.7 }}>Six simple steps from sign-up to admission. We make it effortless.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {steps.map((step, i) => (
              <div key={step.num} className="glass-card gradient-border" style={{ padding: 28, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${step.color}, transparent)` }} />
                <div style={{ position: 'absolute', top: 16, right: 20, fontSize: 56, fontWeight: 900, color: 'var(--text-primary)', opacity: 0.03, lineHeight: 1 }}>{step.num}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: `${step.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${step.color}25`, fontSize: 22 }}>{step.icon}</div>
                  <div>
                    <span style={{ color: step.color, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Step {step.num}</span>
                    <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 18 }}>{step.title}</h3>
                  </div>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.75, paddingLeft: 62 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ STUDY IN INDIA ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }} id="study-india">
        <div className="orb" style={{ bottom: 0, left: '10%', width: 500, height: 500, background: 'rgba(249,115,22,0.06)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div className="responsive-grid-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 60, alignItems: 'center' }}>
            <div>
              <span style={{ color: '#fb923c', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Study in India</span>
              <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, marginBottom: 20, letterSpacing: -0.5, lineHeight: 1.15 }}>World-Class Education<br />at <span style={{ color: '#fb923c' }}>Affordable Costs</span></h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: 32, fontSize: 15 }}>
                India is home to IITs, IIMs, AIIMS, and top private universities offering excellent education at a fraction of global costs. Access cutting-edge research with diverse cultural experiences.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 36 }}>
                {[
                  { label: 'Top IITs & IIMs', icon: '🏆', desc: 'Globally ranked' },
                  { label: 'Low Tuition', icon: '💰', desc: '<$2,500/year' },
                  { label: '1000+ Courses', icon: '📚', desc: 'All disciplines' },
                  { label: 'Rich Culture', icon: '🎭', desc: 'Diverse & welcoming' },
                ].map((item) => (
                  <div key={item.label} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 14 }}>
                    <span style={{ fontSize: 22 }}>{item.icon}</span>
                    <div>
                      <span style={{ color: 'var(--text-primary)', fontSize: 13, fontWeight: 700, display: 'block' }}>{item.label}</span>
                      <span style={{ color: 'var(--text-faint)', fontSize: 11 }}>{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/universities?country=India" className="btn-primary" style={{ background: 'linear-gradient(135deg, #f97316, #fb923c)' }}>
                Explore Indian Universities
                <svg style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>

            {/* Booking Form */}
            <div className="glass-card gradient-border" style={{ padding: '36px 32px', position: 'relative', overflow: 'hidden', textAlign: 'left' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #1D5D9B, #DCA441)' }} />
              
              {bookingStatus === 'success' ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>✓</div>
                  <h3 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Booking Confirmed!</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Thank you for reaching out. Our counselor will contact you shortly.</p>
                  <button onClick={() => { setBookingStatus('idle'); setBookingForm({ name: '', email: '', phone: '', date: '', time: '', topic: '', agreed: false }); }} style={{ marginTop: 24, padding: '10px 24px', background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 8, cursor: 'pointer' }}>Book Another Session</button>
                </div>
              ) : (
                <>
                  <h3 style={{ color: 'var(--text-primary)', fontSize: 24, fontWeight: 800, marginBottom: 8, letterSpacing: -0.5 }}>Book Your Session</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>Fill in your details and we'll schedule a call to discuss your university admission journey</p>
                  
                  <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Full Name *</label>
                      <input required type="text" placeholder="John Doe" value={bookingForm.name} onChange={e => setBookingForm({...bookingForm, name: e.target.value})}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
                        onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Email Address *</label>
                        <input required type="email" placeholder="john@example.com" value={bookingForm.email} onChange={e => setBookingForm({...bookingForm, email: e.target.value})}
                          style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
                          onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Phone Number *</label>
                        <input required type="tel" placeholder="+91 98765 43210" value={bookingForm.phone} onChange={e => setBookingForm({...bookingForm, phone: e.target.value})}
                          style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}
                          onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Preferred Date</label>
                        <input type="date" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})}
                          style={{ width: '100%', padding: '11px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', colorScheme: 'light' }}
                          onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Preferred Time</label>
                        <input type="time" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})}
                          style={{ width: '100%', padding: '11px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', colorScheme: 'light' }}
                          onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>What would you like to discuss?</label>
                      <textarea rows={2} placeholder="E.g., University selection, application process..." value={bookingForm.topic} onChange={e => setBookingForm({...bookingForm, topic: e.target.value})}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', resize: 'none' }}
                        onFocus={e => e.currentTarget.style.borderColor = '#1D5D9B'} onBlur={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'} />
                    </div>

                    {/* Terms & Conditions Checkbox */}
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginTop: 4 }}>
                      <input
                        type="checkbox"
                        checked={bookingForm.agreed}
                        onChange={e => setBookingForm({...bookingForm, agreed: e.target.checked})}
                        style={{ marginTop: 3, width: 16, height: 16, accentColor: '#1D5D9B', cursor: 'pointer', flexShrink: 0 }}
                      />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        I agree to receive Promotional & Informational Communication from Pro Anchor through Emails, calls, SMS and RCS Messages
                      </span>
                    </label>

                    <button type="submit" disabled={bookingStatus === 'submitting' || !bookingForm.agreed}
                      style={{ marginTop: 8, width: '100%', padding: '14px', borderRadius: 10, border: 'none', background: bookingForm.agreed ? 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' : 'linear-gradient(135deg, #94a3b8, #b0bec5)', color: 'white', fontSize: 15, fontWeight: 700, cursor: (bookingStatus === 'submitting' || !bookingForm.agreed) ? 'not-allowed' : 'pointer', opacity: (bookingStatus === 'submitting' || !bookingForm.agreed) ? 0.7 : 1, transition: 'transform 0.2s, box-shadow 0.2s, background 0.3s, opacity 0.3s', boxShadow: bookingForm.agreed ? '0 4px 14px rgba(29,93,155,0.3)' : 'none' }}
                      onMouseEnter={e => { if (bookingStatus !== 'submitting' && bookingForm.agreed) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(29,93,155,0.4)'; } }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = bookingForm.agreed ? '0 4px 14px rgba(29,93,155,0.3)' : 'none'; }}>
                      {bookingStatus === 'submitting' ? 'Submitting...' : 'Submit Booking Request'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <section style={{ padding: '30px 0 40px', position: 'relative' }}>
        <div className="orb" style={{ top: 0, left: '30%', width: 400, height: 400, background: 'var(--hero-blob-1)' }} />
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 3 }}>Student Stories</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginTop: 12, letterSpacing: -0.5 }}>What Students Say</h2>
            <div className="section-line" />
          </div>

          {/* Testimonial Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {testimonials.map((t, i) => (
              <div key={t.name} className="glass-card gradient-border" style={{ padding: 28, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'var(--gradient-glow)', opacity: i === activeTestimonial ? 1 : 0, transition: 'opacity 0.5s' }} />
                {/* Stars */}
                <div style={{ display: 'flex', gap: 3, marginBottom: 18 }}>
                  {[...Array(t.rating)].map((_, j) => (
                    <svg key={j} width="18" height="18" viewBox="0 0 20 20" fill="#facc15"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  ))}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>&ldquo;{t.text}&rdquo;</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99,102,241,0.25)' }}>
                    <span style={{ color: 'white', fontWeight: 800, fontSize: 14 }}>{t.avatar}</span>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-primary)', fontSize: 15, fontWeight: 700 }}>{t.name}</div>
                    <div style={{ color: 'var(--success)', fontSize: 12, fontWeight: 600 }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CTA SECTION ═══════════ */}
      <section style={{ padding: '60px 0 100px', position: 'relative' }}>
        <div style={{ maxWidth: 880, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden' }}>
            {/* Background glow */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.1), rgba(6,182,212,0.06))' }} />
            <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, background: 'var(--hero-blob-1)', borderRadius: '50%', filter: 'blur(120px)' }} />
            <div style={{ position: 'absolute', bottom: -100, left: -100, width: 400, height: 400, background: 'var(--hero-blob-2)', borderRadius: '50%', filter: 'blur(120px)' }} />

            {/* Content */}
            <div className="gradient-border" style={{ position: 'relative', borderRadius: 28, padding: 'clamp(36px, 6vw, 72px)', textAlign: 'center', background: 'var(--bg-card)', backdropFilter: 'blur(24px)' }}>
              <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 200, height: 1, background: 'linear-gradient(to right, transparent, var(--primary), transparent)' }} />

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 50, background: 'rgba(99,102,241,0.08)', marginBottom: 28, border: '1px solid rgba(99,102,241,0.15)' }}>
                <span style={{ fontSize: 14 }}>🚀</span>
                <span style={{ color: 'var(--primary-light)', fontSize: 12, fontWeight: 600 }}>Free to sign up</span>
              </div>

              <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.75rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16, letterSpacing: -0.5, lineHeight: 1.15 }}>Ready to Start Your<br /><span className="gradient-text">Global Education Journey?</span></h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 36, maxWidth: 500, margin: '0 auto 36px', fontSize: 15, lineHeight: 1.7 }}>Join thousands of students who simplified their university application process. Your dream university is just a few clicks away.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
                <Link href="/register" className="btn-primary" style={{ padding: '16px 36px', fontSize: 16 }}>
                  Create Free Account
                  <svg style={{ width: 18, height: 18 }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </Link>
                <Link href="/universities" className="btn-secondary" style={{ padding: '16px 36px', fontSize: 16 }}>Browse Universities</Link>
              </div>

              {/* Social proof */}
              <div style={{ marginTop: 36, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex' }}>
                  {['PS', 'RP', 'AR', 'KS'].map((a, i) => (
                    <div key={a} style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg-card)', marginLeft: i > 0 ? -8 : 0, fontSize: 10, fontWeight: 700, color: 'white' }}>{a}</div>
                  ))}
                </div>
                <span style={{ color: 'var(--text-faint)', fontSize: 13 }}>Join 50,000+ students</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
