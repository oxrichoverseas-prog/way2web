'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { universityApi } from '@/lib/api';

const API = '/api';
const API_BASE = API.replace('/api', '');

// Map API university response to the shape used by the UI
function safeParse(val: any, fallback: any) {
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return fallback; }
  }
  return val || fallback;
}

function mapUniData(data: any) {
  const highlights = safeParse(data.highlights, []);
  const documents = safeParse(data.documents_data, []);
  const scholarships = safeParse(data.scholarships_data, []);
  const intakes = safeParse(data.intake_months, []);
  const feesData = safeParse(data.fees_data, {});

  return {
    id: data.id,
    name: data.name,
    country: data.country,
    city: data.state ? `${data.city}, ${data.state}` : data.city,
    type: (data.type || '').charAt(0).toUpperCase() + (data.type || '').slice(1),
    ranking: data.ranking,
    rankingSource: data.ranking_source || 'NIRF',
    established: data.established_year,
    acceptanceRate: data.acceptance_rate,
    studentCount: data.total_students ? `${Number(data.total_students).toLocaleString('en-IN')}+` : 'N/A',
    applicationFee: Number(data.application_fee) || 0,
    applicationFeeCurrency: data.application_fee_currency || 'INR',
    logo: data.logo || data.name?.charAt(0) || 'U',
    overview: data.overview || '',
    highlights: Array.isArray(highlights) ? highlights : [],
    courses: (data.courses || []).map((c: any) => ({
      name: c.name, level: c.level?.charAt(0).toUpperCase() + c.level?.slice(1) || 'Bachelors',
      duration: c.duration || '4 years', tuition: Number(c.tuition_fee) || 0,
      currency: c.tuition_fee_currency || data.tuition_fee_currency || 'INR',
      mode: (c.mode || 'full_time').replace('_', '-').replace(/\b\w/g, (l: string) => l.toUpperCase()),
      department: c.department || 'General', intake: safeParse(c.intake_months, []) || intakes || ['July'],
    })),
    fees: feesData && Object.keys(feesData).length > 0
      ? feesData
      : {
          application: Number(data.application_fee) || 0,
          tuitionMin: Number(data.tuition_fee_min) || 0,
          tuitionMax: Number(data.tuition_fee_max) || 0,
          currency: data.tuition_fee_currency || 'INR',
          housing: 0, meals: 0, books: 0, insurance: 0,
          total: `₹${Number(data.tuition_fee_min || 0).toLocaleString('en-IN')} - ₹${Number(data.tuition_fee_max || 0).toLocaleString('en-IN')}/year`,
        },
    scholarships: Array.isArray(scholarships) ? scholarships : [],
    documents: Array.isArray(documents) ? documents : [],
    intakes: (Array.isArray(intakes) ? intakes : []).map((m: string) => `${m} (Primary)`),
    website: data.website || '#',
    highestPackage: data.highest_package,
    averagePackage: data.average_package,
    lowestPackage: data.lowest_package,
    placementHighlight: data.placement_highlight,
    naacRating: data.naac_rating,
    videoUrl: data.video_url || '',
    gallery: (data.gallery || []).map((g: any) => ({
      id: g.id,
      imageUrl: g.image_url,
      caption: g.caption || '',
    })),
  };
}

export default function UniversityDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [uni, setUni] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [addedToCart, setAddedToCart] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number>(-1);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`${API}/admin/settings/public`)
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setSiteSettings(d.data); })
      .catch(() => {});

    if (!slug) return;
    setLoading(true);
    setError('');
    universityApi.getById(slug)
      .then(res => {
        if (res.success && res.data) {
          const mapped = mapUniData(res.data);
          setUni(mapped);
          // Check cart
          try {
            const saved = localStorage.getItem('w2v_cart');
            if (saved) {
              const ids = JSON.parse(saved);
              if (Array.isArray(ids) && ids.includes(mapped.id)) setAddedToCart(true);
            }
          } catch {}
        } else {
          setError('University not found');
        }
      })
      .catch(() => setError('Failed to load university data'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleCartToggle = () => {
    if (!uni) return;
    const token = localStorage.getItem('token');
    if (!token) {
      if (window.confirm('Please Sign In or Sign Up to add universities to your application. Click OK to login.')) {
        window.location.href = '/login';
      }
      return;
    }
    const newState = !addedToCart;
    setAddedToCart(newState);
    try {
      const savedIds = JSON.parse(localStorage.getItem('w2v_cart') || '[]');
      const savedData = JSON.parse(localStorage.getItem('w2v_cart_data') || '[]');
      if (newState) {
        if (!savedIds.includes(uni.id)) savedIds.push(uni.id);
        if (!savedData.find((d: any) => String(d.id) === String(uni.id))) {
          savedData.push({
            id: String(uni.id), name: uni.name, country: uni.country,
            fee: uni.fees?.application || 0, currency: uni.fees?.currency || 'INR',
            course: uni.courses?.[0]?.name || 'General',
          });
        }
      } else {
        const idIdx = savedIds.indexOf(uni.id);
        if (idIdx > -1) savedIds.splice(idIdx, 1);
        const dataIdx = savedData.findIndex((d: any) => String(d.id) === String(uni.id));
        if (dataIdx > -1) savedData.splice(dataIdx, 1);
      }
      localStorage.setItem('w2v_cart', JSON.stringify(savedIds));
      localStorage.setItem('w2v_cart_data', JSON.stringify(savedData));
    } catch {}
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📋' },
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'fees', label: 'Fee Structure', icon: '💰' },
    { id: 'scholarships', label: 'Scholarships', icon: '🎓' },
    { id: 'documents', label: 'Documents', icon: '📄' },
    { id: 'gallery', label: 'Gallery', icon: '🖼️' },
  ];

  const getGalleryUrl = (img: any) => img.imageUrl?.startsWith('http') ? img.imageUrl : `${API_BASE}${img.imageUrl}`;

  const getYouTubeId = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?\s]+)/);
    return match ? match[1] : null;
  };

  const waNumber = siteSettings.site_phone || '9100040866';
  const waMessage = encodeURIComponent(`I want to apply to ${uni?.name} directly.`);
  const waUrl = `https://wa.me/${waNumber.replace(/[^0-9]/g, '')}?text=${waMessage}`;

  const formatFee = (amount: number, currency: string) => {
    if (currency === 'INR') return `₹${amount.toLocaleString('en-IN')}`;
    const symbols: Record<string, string> = { USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', SGD: 'S$' };
    return `${symbols[currency] || currency}${amount.toLocaleString()}`;
  };

  // Loading state
  if (loading) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <Navbar />
        <section style={{ paddingTop: 120, textAlign: 'center' }}>
          <div style={{ maxWidth: 600, margin: '0 auto', padding: 40 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', border: '3px solid var(--border-subtle)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite', margin: '0 auto 24px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>Loading university details...</p>
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </section>
        <Footer />
      </main>
    );
  }

  // Error state
  if (error || !uni) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <Navbar />
        <section style={{ paddingTop: 120, textAlign: 'center' }}>
          <div style={{ maxWidth: 600, margin: '0 auto', padding: 40 }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🏫</div>
            <h2 style={{ color: 'var(--text-primary)', fontSize: 24, marginBottom: 8 }}>University Not Found</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 24 }}>
              We couldn&apos;t find details for this university. It may not be in our database yet.
            </p>
            <Link href="/universities" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, background: 'var(--gradient-primary)', color: 'white', textDecoration: 'none', fontWeight: 600 }}>
              ← Browse All Universities
            </Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background-color 0.3s' }}>
      <Navbar />

      {/* Hero Banner */}
      <section style={{ paddingTop: 72, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.1))', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 500, height: 500, background: 'var(--hero-blob-1)', borderRadius: '50%', filter: 'blur(200px)' }} />
        </div>
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '48px 24px 40px' }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: 13, color: 'var(--text-faint)' }}>
            <Link href="/" style={{ color: 'var(--text-faint)', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link href="/universities" style={{ color: 'var(--text-faint)', textDecoration: 'none' }}>Universities</Link>
            <span>/</span>
            <span style={{ color: 'var(--primary)' }}>{uni.name}</span>
          </div>

          <div className="uni-hero-flex" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
            {/* Logo */}
            <div style={{ width: 80, height: 80, borderRadius: 20, background: uni.logo?.length > 1 ? '#fff' : 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', flexShrink: 0, overflow: 'hidden', border: uni.logo?.length > 1 ? '1px solid #e2e8f0' : 'none' }}>
              {uni.logo?.length > 1 ? (
                <img src={uni.logo} alt={uni.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
              ) : (
                <span style={{ fontSize: 32, fontWeight: 800, color: 'white' }}>{uni.logo}</span>
              )}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 300 }}>
              <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.2 }}>{uni.name}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 16 }}>📍 {uni.city}, {uni.country} · Est. {uni.established} · {uni.type}</p>

              {/* Quick Stats */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {uni.ranking && <span className="badge badge-primary" style={{ fontSize: 12, padding: '6px 14px' }}>#{uni.ranking} {uni.rankingSource}</span>}
                {uni.naacRating && <span style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>NAAC {uni.naacRating}</span>}
                {uni.acceptanceRate && <span style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>{uni.acceptanceRate}% Acceptance</span>}
                <span style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: 'rgba(6,182,212,0.15)', color: 'var(--secondary)' }}>{uni.studentCount} Students</span>
                {uni.website && uni.website !== '#' && (
                  <a href={uni.website} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: 'rgba(29,93,155,0.15)', color: '#1D5D9B', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    Official Website
                  </a>
                )}
              </div>
            </div>

            {/* CTA */}
            <div className="uni-hero-cta" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={handleCartToggle}
                style={{ padding: '14px 32px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, background: addedToCart ? 'var(--success)' : 'var(--gradient-primary)', color: 'white', transition: 'all 0.3s', boxShadow: '0 4px 16px rgba(99,102,241,0.25)' }}>
                {addedToCart ? (
                  <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg> Added to Apply</>
                ) : (
                  <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> Add to Apply</>
                )}
              </button>
              <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-faint)', marginBottom: 8 }}>
                App Fee: <strong style={{ color: 'var(--secondary)' }}>{formatFee(uni.fees.application, uni.fees.currency)}</strong>
              </div>
              <a href={waUrl} target="_blank" rel="noopener noreferrer"
                 style={{ 
                   padding: '12px 32px', borderRadius: 12, textDecoration: 'none', 
                   fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, 
                   background: '#25D366', color: 'white', transition: 'all 0.3s', 
                   boxShadow: '0 4px 16px rgba(37, 211, 102, 0.25)' 
                 }}
                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(37, 211, 102, 0.35)'; }}
                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37, 211, 102, 0.25)'; }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                Direct Apply
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="uni-tabs-sticky" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)', position: 'sticky', top: 72, zIndex: 50, transition: 'background-color 0.3s' }}>
        <div className="uni-tabs-bar" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex', gap: 4, overflowX: 'auto' }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ padding: '14px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent', transition: 'all 0.2s', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Content */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px 80px' }}>
        <div className="uni-detail-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>

          {/* Main Content */}
          <div>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>About {uni.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8, marginBottom: 32 }}>{uni.overview}</p>

                {/* Placement Stats */}
                {(uni.highestPackage || uni.averagePackage) && (
                  <div style={{ marginBottom: 32 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Placement Highlights</h3>
                    <div className="glass-card" style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
                      {uni.highestPackage && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 4 }}>Highest Package</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--success)' }}>{uni.highestPackage}</div>
                        </div>
                      )}
                      {uni.averagePackage && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 4 }}>Average Package</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{uni.averagePackage}</div>
                        </div>
                      )}
                      {uni.lowestPackage && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 4 }}>Lowest Package</div>
                          <div style={{ fontSize: 20, fontWeight: 800, color: '#f59e0b' }}>{uni.lowestPackage}</div>
                        </div>
                      )}
                      {uni.placementHighlight && (
                        <div style={{ gridColumn: '1 / -1' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, textAlign: 'center' }}>{uni.placementHighlight}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Highlights */}
                {uni.highlights.length > 0 && (
                  <>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Key Highlights</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 32 }}>
                      {uni.highlights.map((h: string, i: number) => (
                        <div key={i} className="glass-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontSize: 14, fontWeight: 700, flexShrink: 0 }}>✓</span>
                          <span style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500 }}>{h}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Quick Course Preview */}
                {uni.courses.length > 0 && (
                  <>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Popular Courses</h3>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {uni.courses.slice(0, 4).map((c: any, i: number) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                          <div>
                            <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>{c.name}</span>
                            <span style={{ color: 'var(--text-faint)', fontSize: 12, marginLeft: 8 }}>{c.level} · {c.duration}</span>
                          </div>
                          <span style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 14 }}>{formatFee(c.tuition, c.currency)}/yr</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setActiveTab('courses')} style={{ marginTop: 12, padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>View All Courses →</button>
                  </>
                )}

                {/* YouTube Video Embed — at bottom of Overview */}
                {uni.videoUrl && getYouTubeId(uni.videoUrl) && (
                  <div style={{ marginTop: 40 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.06))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>▶️</span>
                      Campus Video Tour
                    </h3>
                    <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid var(--border-subtle)' }}>
                      <iframe
                        src={`https://www.youtube.com/embed/${getYouTubeId(uni.videoUrl)}?rel=0`}
                        title={`${uni.name} Video`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                      />
                    </div>
                    <p style={{ marginTop: 10, fontSize: 12, color: 'var(--text-faint)', textAlign: 'center' }}>Watch an official tour of {uni.name}&apos;s campus and facilities</p>
                  </div>
                )}
              </div>
            )}

            {/* Courses Tab */}
            {activeTab === 'courses' && (
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Courses Offered</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>{uni.courses.length} courses available at {uni.name}</p>
                <div style={{ display: 'grid', gap: 16 }}>
                  {uni.courses.map((course: any, i: number) => (
                    <div key={i} className="glass-card" style={{ padding: 24 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{course.name}</h3>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                            <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', fontWeight: 600 }}>{course.level}</span>
                            <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, background: 'rgba(6,182,212,0.1)', color: 'var(--secondary)', fontWeight: 600 }}>{course.mode}</span>
                            <span style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, background: 'var(--bg-hover)', color: 'var(--text-muted)', fontWeight: 500 }}>{course.department}</span>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
                            <div><span style={{ fontSize: 11, color: 'var(--text-faint)', display: 'block' }}>Duration</span><span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{course.duration}</span></div>
                            <div><span style={{ fontSize: 11, color: 'var(--text-faint)', display: 'block' }}>Language</span><span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>English</span></div>
                            <div><span style={{ fontSize: 11, color: 'var(--text-faint)', display: 'block' }}>Intake</span><span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{course.intake.join(', ')}</span></div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>{formatFee(course.tuition, course.currency)}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-faint)' }}>per year</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fees Tab */}
            {activeTab === 'fees' && (
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Fee Structure</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>Complete cost breakdown for {uni.name}</p>

                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Annual Cost Breakdown</h3>
                  <div style={{ display: 'grid', gap: 12 }}>
                    {[
                      { label: 'Application Fee', amount: uni.fees.application, note: 'One-time, non-refundable' },
                      { label: 'Tuition Fee (Min)', amount: uni.fees.tuitionMin, note: 'as per course' },
                      { label: 'Tuition Fee (Max)', amount: uni.fees.tuitionMax, note: 'as per course' },
                      { label: 'Housing/Accommodation', amount: uni.fees.housing, note: 'On-campus average' },
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: 10, background: i % 2 === 0 ? 'var(--bg-card)' : 'transparent' }}>
                        <div>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: 14 }}>{item.label}</span>
                          <span style={{ color: 'var(--text-faint)', fontSize: 11, marginLeft: 8 }}>{item.note}</span>
                        </div>
                        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--primary)' }}>{formatFee(item.amount, uni.fees.currency)}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 16, padding: '16px', borderRadius: 12, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 16 }}>Estimated Total Cost</span>
                    <span style={{ fontWeight: 800, fontSize: 18 }} className="gradient-text">{uni.fees.total}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Scholarships Tab */}
            {activeTab === 'scholarships' && (
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Scholarships & Financial Aid</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>{uni.scholarships.length} scholarship programs available</p>
                <div style={{ display: 'grid', gap: 16 }}>
                  {uni.scholarships.map((s: any, i: number) => (
                    <div key={i} className="glass-card" style={{ padding: 24 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <span style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎓</span>
                            <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 16 }}>{s.name}</h3>
                          </div>
                          <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                            <div><span style={{ fontSize: 12, color: 'var(--text-faint)' }}>Eligibility: </span><span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.eligibility}</span></div>
                            <div><span style={{ fontSize: 12, color: 'var(--text-faint)' }}>Deadline: </span><span style={{ fontSize: 13, color: 'var(--danger)', fontWeight: 600 }}>{s.deadline}</span></div>
                          </div>
                        </div>
                        <div style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(16,185,129,0.1)', textAlign: 'center' }}>
                          <div style={{ fontSize: 12, color: 'var(--text-faint)', marginBottom: 2 }}>Award</div>
                          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--success)' }}>{s.amount}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Required Documents</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 14 }}>Documents needed for your application to {uni.name}</p>
                <div style={{ display: 'grid', gap: 10 }}>
                  {uni.documents.map((doc: any, i: number) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: doc.required ? 'rgba(239,68,68,0.1)' : 'rgba(99,102,241,0.1)', color: doc.required ? 'var(--danger)' : 'var(--primary)' }}>
                        {doc.required ? '!' : '?'}
                      </span>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>{doc.name}</span>
                          <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', background: doc.required ? 'rgba(239,68,68,0.1)' : 'rgba(99,102,241,0.1)', color: doc.required ? 'var(--danger)' : 'var(--primary)' }}>
                            {doc.required ? 'Required' : 'Optional'}
                          </span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.5 }}>{doc.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gallery Tab */}
            {activeTab === 'gallery' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <div>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>📸 Photo Gallery</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Explore {uni.name}&apos;s campus, facilities, and student life</p>
                  </div>
                  {uni.gallery.length > 0 && (
                    <span style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: 'rgba(99,102,241,0.1)', color: 'var(--primary)' }}>
                      {uni.gallery.length} Photo{uni.gallery.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {uni.gallery.length > 0 ? (
                  <>
                    {/* Featured large image */}
                    <div
                      onClick={() => setLightboxIdx(0)}
                      style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden', cursor: 'pointer', marginBottom: 16, border: '1px solid var(--border-subtle)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', transition: 'all 0.3s' }}
                      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.15)'; }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'; }}
                    >
                      <img src={getGalleryUrl(uni.gallery[0])} alt={uni.gallery[0].caption || `${uni.name} featured`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 20px 16px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                          <span style={{ color: 'white', fontSize: 14, fontWeight: 600 }}>Click to view full size</span>
                        </div>
                      </div>
                    </div>

                    {/* Grid of remaining images */}
                    {uni.gallery.length > 1 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                        {uni.gallery.slice(1).map((img: any, i: number) => (
                          <div
                            key={img.id || i}
                            onClick={() => setLightboxIdx(i + 1)}
                            style={{ borderRadius: 12, overflow: 'hidden', cursor: 'pointer', position: 'relative', aspectRatio: '4/3', border: '1px solid var(--border-subtle)', transition: 'all 0.3s', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; }}
                          >
                            <img src={getGalleryUrl(img)} alt={img.caption || `${uni.name} photo ${i + 2}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            {img.caption && (
                              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '6px 10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.6))', color: 'white', fontSize: 11, fontWeight: 500 }}>
                                {img.caption}
                              </div>
                            )}
                            <div style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '60px 20px', borderRadius: 16, border: '2px dashed var(--border-subtle)', background: 'var(--bg-card)' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📷</div>
                    <h3 style={{ color: 'var(--text-primary)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No Photos Yet</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 400, margin: '0 auto' }}>Gallery photos for {uni.name} will be available soon. Check back later for campus images, events, and more!</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="uni-detail-sidebar" style={{ position: 'sticky', top: 130, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Quick Info Card */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>Quick Facts</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                {[
                  ...(uni.ranking ? [{ icon: '🏆', label: 'Ranking', value: `#${uni.ranking} ${uni.rankingSource}` }] : []),
                  ...(uni.naacRating ? [{ icon: '⭐', label: 'NAAC', value: uni.naacRating }] : []),
                  ...(uni.acceptanceRate ? [{ icon: '📊', label: 'Acceptance', value: `${uni.acceptanceRate}%` }] : []),
                  { icon: '👥', label: 'Students', value: uni.studentCount },
                  { icon: '🏛️', label: 'Type', value: uni.type },
                  { icon: '📅', label: 'Established', value: uni.established },
                  { icon: '💰', label: 'Tuition', value: `${formatFee(uni.fees.tuitionMin, uni.fees.currency)} - ${formatFee(uni.fees.tuitionMax, uni.fees.currency)}/yr` },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
                      <span>{item.icon}</span> {item.label}
                    </span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 13 }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Apply CTA */}
            <div className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>Ready to Apply?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>Add to cart and apply through our unified application.</p>
              <button onClick={handleCartToggle}
                style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 700, background: addedToCart ? 'var(--success)' : 'var(--gradient-primary)', color: 'white', transition: 'all 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(99,102,241,0.2)' }}>
                {addedToCart ? '✓ Added to Apply' : '🛒 Add to Apply'}
              </button>
              <p style={{ color: 'var(--text-faint)', fontSize: 12, marginTop: 10 }}>Application Fee: <strong style={{ color: 'var(--secondary)' }}>{formatFee(uni.fees.application, uni.fees.currency)}</strong></p>
            </div>

            {/* Links */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Links</h3>
              <a href={uni.website} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', textDecoration: 'none', fontSize: 14, fontWeight: 500, padding: '8px 0' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Official Website →
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Lightbox with Navigation */}
      {lightboxIdx >= 0 && uni?.gallery?.length > 0 && (
        <div
          onClick={() => setLightboxIdx(-1)}
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(12px)' }}
        >
          {/* Close button */}
          <button
            onClick={(e) => { e.stopPropagation(); setLightboxIdx(-1); }}
            style={{ position: 'absolute', top: 20, right: 20, width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', fontSize: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', zIndex: 10 }}
          >✕</button>

          {/* Image counter */}
          <div style={{ position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)', padding: '6px 16px', borderRadius: 20, background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 13, fontWeight: 600, zIndex: 10 }}>
            {lightboxIdx + 1} / {uni.gallery.length}
          </div>

          {/* Previous button */}
          {lightboxIdx > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(prev => prev - 1); }}
              style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', zIndex: 10, transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
          )}

          {/* Next button */}
          {lightboxIdx < uni.gallery.length - 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); setLightboxIdx(prev => prev + 1); }}
              style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', zIndex: 10, transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          )}

          {/* Image */}
          <img
            src={getGalleryUrl(uni.gallery[lightboxIdx])}
            alt={uni.gallery[lightboxIdx]?.caption || 'Gallery'}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '85vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: 8, cursor: 'default' }}
          />

          {/* Caption */}
          {uni.gallery[lightboxIdx]?.caption && (
            <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', padding: '8px 20px', borderRadius: 12, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', color: 'white', fontSize: 14, fontWeight: 500, maxWidth: '80vw', textAlign: 'center' }}>
              {uni.gallery[lightboxIdx].caption}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
