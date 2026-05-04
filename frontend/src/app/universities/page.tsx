'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useMemo, useEffect, Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { universityApi } from '@/lib/api';

const sortOptions = [
  { value: 'ranking', label: 'Ranking (Best First)' },
  { value: 'fee_low', label: 'Tuition: Low to High' },
  { value: 'fee_high', label: 'Tuition: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
  { value: 'acceptance', label: 'Acceptance Rate' },
];

function UniversitiesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [state, setState] = useState(searchParams.get('state') || 'All');
  const [course, setCourse] = useState(searchParams.get('course') || 'All');
  const [fee, setFee] = useState(searchParams.get('fee') || 'All');
  const [type, setType] = useState(searchParams.get('type') || 'All');
  const [sortBy, setSortBy] = useState('ranking');
  const [showFilters, setShowFilters] = useState(false);
  const [countriesList, setCountriesList] = useState<string[]>([]);
  const [universities, setUniversities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<string[]>([]);
  const [statesList, setStatesList] = useState<string[]>([]);
  const [coursesList, setCoursesList] = useState<string[]>([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('w2v_cart');
    if (saved) {
      try { setCartItems(JSON.parse(saved)); } catch {}
    }
  }, []);

  // Fetch universities from API
  useEffect(() => {
    const fetchUniversities = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('limit', '100');
        params.set('sort', sortBy);
        if (search) params.set('search', search);
        if (country !== 'All') params.set('country', country);
        if (state !== 'All') params.set('state', state);
        if (type !== 'All') params.set('type', type);
        if (course !== 'All') params.set('course', course);
        if (fee && fee !== 'All' && fee !== 'Fees Range') {
          const [min, max] = fee.split('-');
          if (min) params.set('fee_min', min);
          if (max) params.set('fee_max', max);
        }

        const res = await universityApi.getAll(params.toString());
        if (res?.data?.universities) {
          setUniversities(res.data.universities);
          // Extract unique states & courses for filter
          // Extract unique countries, states & courses for filter (only on first load without country filter)
          if (countriesList.length === 0) {
            // Fetch all universities to build country list
            try {
              const allRes = await universityApi.getAll('limit=500');
              const allUnis = allRes?.data?.universities || [];
              const ctrs = [...new Set(allUnis.map((u: any) => u.country).filter(Boolean))] as string[];
              setCountriesList(ctrs.sort());
              if (statesList.length === 0) {
                const sts = [...new Set(allUnis.map((u: any) => u.state).filter(Boolean))] as string[];
                setStatesList(sts.sort());
              }
              if (coursesList.length === 0) {
                const courses = new Set<string>();
                allUnis.forEach((u: any) => {
                  u.courses?.forEach((c: any) => {
                    const name = c.name?.replace('B.Tech in ', '') || '';
                    if (name) courses.add(name);
                  });
                });
                setCoursesList([...courses].sort());
              }
            } catch {}
          }
        }
      } catch (err: any) {
        console.error('Failed to fetch universities:', err);
        setError(err.message || 'Failed to connect to the server');
      } finally {
        setLoading(false);
      }
    };
    fetchUniversities();
  }, [search, country, state, course, fee, type, sortBy]);

  const toggleCart = (id: string, e?: React.MouseEvent) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const token = localStorage.getItem('token');
    if (!token) {
      if (window.confirm('Please Sign In or Sign Up to add universities to your application. Click OK to login.')) {
        window.location.href = '/login';
      }
      return;
    }
    setCartItems(prev => {
      const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      const cartData = universities.filter(u => next.includes(u.id)).map(u => ({
        id: u.id, name: u.name, country: u.country, fee: u.application_fee,
        currency: u.application_fee_currency, course: u.courses?.[0]?.name || 'General',
      }));
      localStorage.setItem('w2v_cart', JSON.stringify(next));
      localStorage.setItem('w2v_cart_data', JSON.stringify(cartData));
      window.dispatchEvent(new Event('cartUpdated'));
      return next;
    });
  };

  const formatFee = (amount: number, currency: string) => {
    if (!amount) return 'N/A';
    if (currency === 'INR') return `₹${Number(amount).toLocaleString()}`;
    const symbols: Record<string, string> = { USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', SGD: 'S$' };
    return `${symbols[currency] || currency}${Number(amount).toLocaleString()}`;
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background-color 0.3s' }}>
      <Navbar />

      {/* Hero */}
      <section style={{ paddingTop: 120, paddingBottom: 48, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 800, height: 400, background: 'var(--hero-blob-1)', borderRadius: '50%', filter: 'blur(200px)' }} />
        </div>
        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12 }}>
            {country !== 'All' ? (
              <>Universities in <span className="gradient-text">{country}</span></>
            ) : (
              <>Explore <span className="gradient-text">Universities</span></>
            )}
          </h1>
          <p style={{ color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto 16px', fontSize: 16, lineHeight: 1.7 }}>
            {country !== 'All'
              ? `Browse top universities in ${country}. Add them to your cart and apply with a single form.`
              : 'Find and compare top universities worldwide. Add them to your cart and apply with a single form.'
            }
          </p>

          {/* Active Country Filter Banner */}
          {country !== 'All' && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 18px',
              borderRadius: 30, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
              marginBottom: 20,
            }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)' }}>🌍 Showing: {country}</span>
              <button onClick={() => setCountry('All')} style={{
                padding: '2px 8px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: 'rgba(239,68,68,0.1)', color: '#dc2626', fontSize: 12, fontWeight: 600,
              }}>✕ Clear</button>
            </div>
          )}

          {/* Search Bar */}
          <div style={{ maxWidth: 700, margin: '0 auto 24px' }}>
            <div className="responsive-search-bar" style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: 14, border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
              <svg style={{ width: 20, height: 20, color: 'var(--text-faint)', marginLeft: 16, flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input className="responsive-search-input" type="text" placeholder="Search by university name, city, or state..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ flex: 1, padding: '14px 16px', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 15 }} />
              <button onClick={() => setShowFilters(!showFilters)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', margin: '6px 0 6px 6px', borderRadius: 10, background: showFilters ? 'var(--primary)' : 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: showFilters ? 'white' : 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6M9 8h6M17 16h6"/></svg>
                Filters
              </button>
              {/* State Filter Dropdown */}
              <div style={{ position: 'relative', margin: '6px 6px 6px 0' }}>
                <select
                  value={state}
                  onChange={e => setState(e.target.value)}
                  style={{
                    padding: '10px 32px 10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${state !== 'All' ? '#1D5D9B' : 'var(--border-subtle)'}`,
                    background: state !== 'All' ? 'rgba(29,93,155,0.06)' : 'var(--bg-card)',
                    color: state !== 'All' ? '#1D5D9B' : 'var(--text-muted)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    outline: 'none',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 10px center',
                    transition: 'all 0.2s',
                    minWidth: 130,
                  }}
                >
                  <option value="All">📍 All States</option>
                  {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {/* Active state filter badge below search bar */}
            {state !== 'All' && (
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px',
                  borderRadius: 20, background: 'rgba(29,93,155,0.06)', border: '1px solid rgba(29,93,155,0.15)',
                  fontSize: 13, fontWeight: 600, color: '#1D5D9B',
                }}>
                  📍 State: {state}
                  <button onClick={() => setState('All')} style={{
                    padding: '1px 6px', borderRadius: 4, border: 'none', cursor: 'pointer',
                    background: 'rgba(239,68,68,0.1)', color: '#dc2626', fontSize: 11, fontWeight: 700,
                    lineHeight: 1.4,
                  }}>✕</button>
                </span>
              </div>
            )}
          </div>

          {/* Results Count + Sort */}
          <div className="responsive-filters-row" style={{ maxWidth: 700, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {loading ? 'Loading...' : <>Showing <strong style={{ color: 'var(--text-primary)' }}>{universities.length}</strong> universities</>}
            </span>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              style={{ padding: '8px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none', cursor: 'pointer' }}>
              {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 80px' }}>
        <div className={showFilters ? 'responsive-grid-sidebar' : ''} style={{ display: 'grid', gridTemplateColumns: showFilters ? '280px 1fr' : '1fr', gap: 24, alignItems: 'start' }}>

          {/* Sidebar Filters */}
          {showFilters && (
            <div className="glass-card" style={{ padding: 24, position: 'sticky', top: 96, transition: 'all 0.3s' }}>
              <h3 style={{ color: 'var(--text-primary)', fontSize: 16, fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>
                Filters
              </h3>

              {/* Country Filter */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Country</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 160, overflowY: 'auto' }}>
                  <button onClick={() => setCountry('All')}
                    style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: country === 'All' ? 600 : 400, background: country === 'All' ? 'rgba(99,102,241,0.1)' : 'transparent', color: country === 'All' ? 'var(--primary)' : 'var(--text-muted)', transition: 'all 0.15s' }}>
                    🌍 All Countries
                  </button>
                  {countriesList.map(c => (
                    <button key={c} onClick={() => setCountry(c)}
                      style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: country === c ? 600 : 400, background: country === c ? 'rgba(99,102,241,0.1)' : 'transparent', color: country === c ? 'var(--primary)' : 'var(--text-muted)', transition: 'all 0.15s' }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* State Filter */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>State</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 160, overflowY: 'auto' }}>
                  <button onClick={() => setState('All')}
                    style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: state === 'All' ? 600 : 400, background: state === 'All' ? 'rgba(99,102,241,0.1)' : 'transparent', color: state === 'All' ? 'var(--primary)' : 'var(--text-muted)', transition: 'all 0.15s' }}>
                    🌍 All States
                  </button>
                  {statesList.map(s => (
                    <button key={s} onClick={() => setState(s)}
                      style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: state === s ? 600 : 400, background: state === s ? 'rgba(99,102,241,0.1)' : 'transparent', color: state === s ? 'var(--primary)' : 'var(--text-muted)', transition: 'all 0.15s' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type Filter */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Type</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['All', 'private', 'deemed'].map(t => (
                    <button key={t} onClick={() => setType(t)}
                      style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: type === t ? 'var(--primary)' : 'transparent', color: type === t ? 'white' : 'var(--text-muted)', transition: 'all 0.15s', textTransform: 'capitalize' }}>
                      {t === 'All' ? 'All' : t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Course Filter */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Course</label>
                <select value={course} onChange={e => setCourse(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border-primary)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, outline: 'none' }}>
                  <option value="All">All Courses</option>
                  {coursesList.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Reset */}
              <button onClick={() => { setCountry('All'); setState('All'); setCourse('All'); setType('All'); setSearch(''); }}
                style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' }}>
                Reset All Filters
              </button>
            </div>
          )}

          {/* University Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {error ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 80 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
                <h3 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Error Loading Data</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{error}</p>
                <button onClick={() => window.location.reload()} style={{ marginTop: 20, padding: '10px 20px', borderRadius: 10, background: 'var(--primary)', color: 'white', border: 'none', cursor: 'pointer' }}>Retry</button>
              </div>
            ) : loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="glass-card" style={{ overflow: 'hidden', minHeight: 380 }}>
                  <div style={{ height: 140, background: 'var(--stat-bg)', animation: 'pulse 1.5s infinite' }} />
                  <div style={{ padding: 20 }}>
                    <div style={{ height: 14, background: 'var(--stat-bg)', borderRadius: 6, marginBottom: 8, width: '40%', animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 20, background: 'var(--stat-bg)', borderRadius: 6, marginBottom: 12, animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 14, background: 'var(--stat-bg)', borderRadius: 6, marginBottom: 16, width: '60%', animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 80, background: 'var(--stat-bg)', borderRadius: 10, marginBottom: 16, animation: 'pulse 1.5s infinite' }} />
                    <div style={{ height: 40, background: 'var(--stat-bg)', borderRadius: 10, animation: 'pulse 1.5s infinite' }} />
                  </div>
                </div>
              ))
            ) : universities.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 80 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                <h3 style={{ color: 'var(--text-primary)', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>No universities found</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Try adjusting your filters or search terms</p>
              </div>
            ) : universities.map(uni => {
              const coursesArr = uni.courses || [];
              return (
              <div key={uni.id} 
                onClick={() => router.push(`/universities/${uni.slug}`)}>
              <div className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(99,102,241,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = ''; }}>
                {/* Card Header */}
                <div style={{ height: 160, position: 'relative', overflow: 'hidden', background: '#fff' }}>
                  {uni.logo ? (
                    <img src={uni.logo} alt={uni.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 16 }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(168,85,247,0.08))' }}>
                      <span style={{ fontSize: 48, opacity: 0.2 }}>🏛️</span>
                    </div>
                  )}
                  {uni.is_featured && (
                    <span style={{ position: 'absolute', top: 12, right: 12, padding: '4px 10px', borderRadius: 6, background: 'rgba(245,158,11,0.9)', color: 'white', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Featured</span>
                  )}
                  {uni.naac_rating && (
                    <span style={{ position: 'absolute', top: 12, left: 12, padding: '4px 10px', borderRadius: 6, background: 'rgba(16,185,129,0.9)', color: 'white', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>NAAC {uni.naac_rating}</span>
                  )}
                </div>

                {/* Card Body */}
                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Tags */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    {uni.ranking && <span className="badge badge-primary" style={{ fontSize: 11 }}>#{uni.ranking} NIRF</span>}
                    <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, background: 'var(--bg-hover)', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'capitalize' }}>{uni.type}</span>
                    {uni.established_year && <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, background: 'var(--bg-hover)', color: 'var(--text-muted)', fontWeight: 500 }}>Est. {uni.established_year}</span>}
                  </div>

                  {/* Name & Location */}
                  <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 16, marginBottom: 4, transition: 'color 0.2s' }}>{uni.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>📍 {uni.city}, {uni.state || uni.country}</p>

                  {/* Fee Info */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 8, padding: 12, borderRadius: 10, background: 'var(--bg-card)' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 2 }}>App Fee</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--secondary)' }}>{uni.application_fee == 0 ? 'Free' : formatFee(uni.application_fee, uni.application_fee_currency)}</div>
                    </div>
                    <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border-subtle)', borderRight: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 2 }}>Tuition/yr</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>{formatFee(uni.tuition_fee_min, uni.tuition_fee_currency)}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 2 }}>Accept</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>{uni.acceptance_rate ? `${uni.acceptance_rate}%` : 'N/A'}</div>
                    </div>
                  </div>

                  {/* Placement Packages */}
                  {(uni.highest_package || uni.average_package || uni.lowest_package) && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16, padding: 12, borderRadius: 10, background: 'linear-gradient(135deg, rgba(139,92,246,0.04), rgba(99,102,241,0.04))', border: '1px solid rgba(139,92,246,0.08)' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.3 }}>Highest Pkg</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>{uni.highest_package || 'N/A'}</div>
                      </div>
                      <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(139,92,246,0.12)', borderRight: '1px solid rgba(139,92,246,0.12)' }}>
                        <div style={{ fontSize: 10, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.3 }}>Avg Pkg</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>{uni.average_package || 'N/A'}</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: '#8b5cf6', marginBottom: 2, fontWeight: 600, letterSpacing: 0.3 }}>Lowest Pkg</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed' }}>{uni.lowest_package || 'N/A'}</div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', marginBottom: 8 }}>
                    <span style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: 10, border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all 0.2s', display: 'block' }}>
                      View Details
                    </span>
                    <button onClick={(e) => toggleCart(uni.id, e)}
                      style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: cartItems.includes(uni.id) ? 'var(--success)' : 'var(--gradient-primary)', color: 'white' }}>
                      {cartItems.includes(uni.id) ? (
                        <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg> Added</>
                      ) : (
                        <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> Add to Apply</>
                      )}
                    </button>
                  </div>
                  <a href={`https://wa.me/919999999999?text=${encodeURIComponent(`I want to apply to ${uni.name} directly.`)}`}
                    target="_blank" rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ width: '100%', padding: '10px', borderRadius: 10, textDecoration: 'none', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#25D366', color: 'white', transition: 'all 0.2s' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                    Direct Apply
                  </a>
                </div>
              </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export const dynamic = 'force-dynamic';

export default function UniversitiesPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div>Loading...</div></div>}>
      <UniversitiesPageContent />
    </Suspense>
  );
}
