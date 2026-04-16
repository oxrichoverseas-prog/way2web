'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { useCurrency } from '@/lib/useCurrency';

const defaultCart = [
  { id: '1', name: 'Harvard University', country: 'United States', fee: 75, currency: 'USD', course: 'Computer Science' },
  { id: '2', name: 'University of Oxford', country: 'United Kingdom', fee: 60, currency: 'GBP', course: 'MBA' },
  { id: '3', name: 'IIT Delhi', country: 'India', fee: 25, currency: 'USD', course: 'Data Science' },
];

const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';

// Dynamically load Razorpay SDK
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CartPage() {
  const [items, setItems] = useState<any[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState('');
  const [paySuccess, setPaySuccess] = useState(false);
  const isDark = false;
  const { symbol: cs } = useCurrency();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponData, setCouponData] = useState<any>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponError, setCouponError] = useState(false);

  // Load cart from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('w2v_cart_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) { setItems(parsed); return; }
      } catch {}
    }
    setItems(defaultCart);
  }, []);

  const subtotal = items.reduce((sum, item) => sum + (item.fee || 0), 0);
  const discount = couponData?.discount_amount || 0;
  const total = Math.max(0, subtotal - discount);

  const removeItem = (id: string) => {
    setItems(prev => {
      const next = prev.filter(i => i.id !== id);
      localStorage.setItem('w2v_cart_data', JSON.stringify(next));
      const ids = next.map(i => Number(i.id));
      localStorage.setItem('w2v_cart', JSON.stringify(ids));
      return next;
    });
    // Reset coupon if items change
    if (couponData) {
      setCouponData(null); setCouponMsg(''); setCouponCode('');
    }
  };

  // ─── Coupon Handlers ───
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true); setCouponMsg(''); setCouponError(false); setCouponData(null);
    try {
      const res = await fetch(`${API}/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim(), order_amount: subtotal }),
      });
      const data = await res.json();
      if (data.success) {
        setCouponData(data.data);
        setCouponMsg(data.message);
        setCouponError(false);
      } else {
        setCouponMsg(data.message || 'Invalid coupon.');
        setCouponError(true);
      }
    } catch {
      setCouponMsg('Failed to validate coupon.');
      setCouponError(true);
    }
    setCouponLoading(false);
  };

  const removeCoupon = () => {
    setCouponData(null); setCouponMsg(''); setCouponCode(''); setCouponError(false);
  };

  const getToken = () => localStorage.getItem('token');

  // Create application in backend from cart items
  const createApplicationFromCart = async (cartItems: any[]) => {
    const token = getToken();
    if (!token || cartItems.length === 0) return;
    try {
      const university_ids = cartItems.map(item => ({
        university_id: parseInt(item.id),
        course_id: null,
      }));
      const totalFee = cartItems.reduce((sum, item) => sum + (item.fee || 0), 0);
      await fetch(`${API}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          university_ids,
          personal_details: {},
          academic_history: {},
          test_scores: {},
          statement_of_purpose: '',
          total_fee: totalFee,
          payment_status: 'completed',
          status: 'submitted',
        }),
      });
    } catch (err) {
      console.error('Failed to create application:', err);
    }
  };

  // Record coupon usage after successful payment
  const recordCouponUsage = async () => {
    if (!couponData?.code) return;
    try {
      await fetch(`${API}/coupons/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponData.code }),
      });
    } catch {}
  };

  // ─── Razorpay Payment ───
  const handleRazorpayPayment = useCallback(async () => {
    setPaying(true);
    setPayMsg('');
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPayMsg('Failed to load Razorpay. Please check your internet connection.');
        setPaying(false);
        return;
      }

      const token = getToken();

      if (token) {
        try {
          // Send subtotal + coupon_code to backend — server validates coupon & computes final amount
          const orderRes = await fetch(`${API}/payments/razorpay/order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              amount: subtotal,
              currency: 'INR',
              description: `Application fee for ${items.map(i => i.name).join(', ')}`,
              coupon_code: couponData?.code || '',
            }),
          });
          const orderData = await orderRes.json();

          if (orderData.success && orderData.data) {
            // Handle free order (100% coupon discount)
            if (orderData.data.free_order) {
              await recordCouponUsage();
              await createApplicationFromCart(items);
              setPaySuccess(true);
              setPayMsg('🎉 Payment successful! Your coupon covered the full amount. Applications submitted.');
              localStorage.removeItem('w2v_cart');
              localStorage.removeItem('w2v_cart_data');
              window.dispatchEvent(new Event('cartUpdated'));
              setItems([]);
              setPaying(false);
              return;
            }

            const keyId = orderData.data.key_id;
            if (!keyId) {
              setPayMsg('Razorpay Key ID not configured. Please ask admin to set up payment keys in Settings → Payment Gateways.');
              setPaying(false);
              return;
            }

            // Use server-computed amount (already in paise from server)
            const options = {
              key: keyId,
              amount: orderData.data.amount,
              currency: orderData.data.currency,
              name: 'Way2Vidyalaya',
              description: `Application fee for ${items.length} university(s)${orderData.data.coupon_applied ? ` (Coupon: ${orderData.data.coupon_code})` : ''}`,
              order_id: orderData.data.order_id,
              handler: async (response: any) => {
                try {
                  const verifyRes = await fetch(`${API}/payments/razorpay/verify`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_signature: response.razorpay_signature,
                      payment_id: orderData.data.payment_id,
                    }),
                  });
                  const verifyData = await verifyRes.json();
                  if (verifyData.success) {
                    await recordCouponUsage();
                    await createApplicationFromCart(items);
                    setPaySuccess(true);
                    setPayMsg('🎉 Payment successful! Your applications have been submitted.');
                    localStorage.removeItem('w2v_cart');
                    localStorage.removeItem('w2v_cart_data');
                    window.dispatchEvent(new Event('cartUpdated'));
                    setItems([]);
                  } else {
                    setPayMsg('Payment verification failed. Please contact support.');
                  }
                } catch {
                  setPayMsg('Payment completed but verification failed. Please contact support with your payment ID.');
                }
                setPaying(false);
              },
              modal: { ondismiss: () => { setPaying(false); setPayMsg('Payment cancelled.'); } },
              prefill: {},
              theme: { color: '#1D5D9B' },
            };

            try {
              const user = JSON.parse(localStorage.getItem('user') || '{}');
              if (user.email) (options.prefill as any).email = user.email;
              if (user.phone) (options.prefill as any).contact = user.phone;
              if (user.first_name) (options.prefill as any).name = `${user.first_name} ${user.last_name || ''}`.trim();
            } catch {}

            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', (response: any) => {
              setPayMsg(`Payment failed: ${response.error?.description || 'Unknown error'}`);
              setPaying(false);
            });
            rzp.open();
            return;
          } else {
            setPayMsg(orderData.message || 'Failed to create payment order.');
            setPaying(false);
            return;
          }
        } catch (err) {
          console.error('Razorpay order error:', err);
        }
      }

      // Fallback: not logged in — try basic checkout with config key
      let razorpayKeyId = '';
      try {
        const settingsRes = await fetch(`${API}/payments/config`);
        const settingsData = await settingsRes.json();
        if (settingsData.success && settingsData.data?.razorpay_key_id) {
          razorpayKeyId = settingsData.data.razorpay_key_id;
        }
      } catch {}

      if (razorpayKeyId) {
        const options = {
          key: razorpayKeyId,
          amount: total * 100,
          currency: 'INR',
          name: 'Way2Vidyalaya',
          description: `Application fee for ${items.length} university(s)`,
          handler: async () => {
            await recordCouponUsage();
            await createApplicationFromCart(items);
            setPaySuccess(true);
            setPayMsg('🎉 Payment successful! Your applications have been submitted.');
            localStorage.removeItem('w2v_cart');
            localStorage.removeItem('w2v_cart_data');
            window.dispatchEvent(new Event('cartUpdated'));
            setItems([]);
            setPaying(false);
          },
          modal: { ondismiss: () => { setPaying(false); setPayMsg('Payment cancelled.'); } },
          theme: { color: '#1D5D9B' },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        return;
      }

      setPayMsg('Razorpay is not configured yet. Please ask the admin to add Razorpay API keys in Admin → Settings → Payment Gateways.');
      setPaying(false);
    } catch (err) {
      setPayMsg('Payment initiation failed. Please try again.');
      setPaying(false);
    }
  }, [subtotal, total, items, couponData]);

  // ─── Stripe Payment ───
  const handleStripePayment = useCallback(async () => {
    setPaying(true);
    setPayMsg('');
    const token = getToken();
    if (!token) {
      setPayMsg('Please log in to make a payment.');
      setPaying(false);
      return;
    }
    try {
      const res = await fetch(`${API}/payments/stripe/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          amount: subtotal,
          currency: 'usd',
          description: `Application fee for ${items.map(i => i.name).join(', ')}`,
          coupon_code: couponData?.code || '',
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.url) {
        await recordCouponUsage();
        window.location.href = data.data.url;
      } else {
        setPayMsg(data.message || 'Stripe is not configured yet. Please ask the admin to set up Stripe keys.');
      }
    } catch {
      setPayMsg('Stripe payment failed. Please try again.');
    }
    setPaying(false);
  }, [subtotal, items, couponData]);

  const handlePay = () => {
    if (items.length === 0) return;
    if (paymentMethod === 'razorpay') handleRazorpayPayment();
    else handleStripePayment();
  };

  // Theme-aware colors
  const textPrimary = isDark ? '#eef0ff' : '#0c0e24';
  const textSecondary = isDark ? '#c0c6e8' : '#2a2e58';
  const textMuted = isDark ? '#7e86bf' : '#585e93';
  const textFaint = isDark ? '#535c99' : '#858bb8';
  const cardBg = isDark
    ? 'linear-gradient(145deg, rgba(12,15,55,0.75), rgba(10,15,46,0.6))'
    : 'linear-gradient(145deg, rgba(255,255,255,0.95), rgba(248,249,255,0.85))';
  const cardBorder = isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.08)';
  const cardShadow = isDark
    ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)'
    : '0 4px 20px rgba(99,102,241,0.06), inset 0 1px 0 rgba(255,255,255,0.6)';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const activeGatewayBg = isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)';
  const activeGatewayBorder = isDark ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.25)';
  const inactiveGatewayBg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)';
  const inactiveGatewayBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const avatarBg = isDark
    ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(6,182,212,0.15))'
    : 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.1))';
  const avatarText = isDark ? '#a5b4fc' : '#4f46e5';

  const cardStyle: React.CSSProperties = {
    background: cardBg,
    border: `1px solid ${cardBorder}`,
    borderRadius: 20,
    backdropFilter: 'blur(20px)',
    boxShadow: cardShadow,
    transition: 'all 0.3s',
  };

  // Payment success state
  if (paySuccess) {
    return (
      <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 0.4s ease' }}>
        <Navbar />
        <div style={{ paddingTop: 96, paddingBottom: 48, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...cardStyle, padding: 64, textAlign: 'center', maxWidth: 520, margin: '0 24px' }}>
            <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
            <h2 style={{ color: textPrimary, fontSize: 26, fontWeight: 800, marginBottom: 12 }}>Payment Successful!</h2>
            <p style={{ color: textMuted, fontSize: 15, lineHeight: 1.7, marginBottom: 32 }}>
              Your application fees have been paid successfully. We&apos;ll process your applications and keep you updated on their status.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/dashboard" style={{
                padding: '14px 28px', borderRadius: 14, border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 700, background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                color: 'white', textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
              }}>Go to Dashboard</Link>
              <Link href="/universities" style={{
                padding: '14px 28px', borderRadius: 14,
                border: `1px solid ${cardBorder}`, cursor: 'pointer',
                fontSize: 14, fontWeight: 600, color: textMuted, textDecoration: 'none',
              }}>Browse More Universities</Link>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 0.4s ease' }}>
      <Navbar />
      <div style={{ paddingTop: 96, paddingBottom: 48, minHeight: '100vh' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: textPrimary, marginBottom: 8, letterSpacing: -0.5 }}>Application Cart</h1>
          <p style={{ color: textMuted, marginBottom: 32, fontSize: 15 }}>Review your selected universities and proceed to checkout</p>

          {items.length === 0 ? (
            <div style={{ ...cardStyle, padding: 64, textAlign: 'center' }}>
              <span style={{ fontSize: 60, display: 'block', marginBottom: 16 }}>🛒</span>
              <h3 style={{ color: textPrimary, fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Your cart is empty</h3>
              <p style={{ color: textMuted, marginBottom: 24 }}>Browse universities and add them to your cart</p>
              <Link href="/universities" className="btn-primary">Browse Universities</Link>
            </div>
          ) : (
            <div className="cart-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
              {/* Cart Items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {items.map((item) => (
                  <div key={item.id} style={{
                    ...cardStyle,
                    padding: '24px 28px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    cursor: 'pointer',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = cardBorder; e.currentTarget.style.transform = 'translateX(0)'; }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: 56, height: 56, borderRadius: 16,
                      background: avatarBg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <span style={{ fontSize: 20, fontWeight: 800, color: avatarText }}>{item.name[0]}</span>
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <h3 style={{ color: textPrimary, fontWeight: 700, fontSize: 15 }}>{item.name}</h3>
                      <p style={{ color: textMuted, fontSize: 13, marginTop: 2 }}>{item.course} • {item.country}</p>
                    </div>
                    {/* Price + Remove */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: textPrimary, fontWeight: 700, fontSize: 16 }}>{cs}{item.fee}</div>
                      <button onClick={() => removeItem(item.id)}
                        style={{ color: '#fb7185', fontSize: 12, fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', marginTop: 4, transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#f43f5e'}
                        onMouseLeave={e => e.currentTarget.style.color = '#fb7185'}
                      >Remove</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div style={{ ...cardStyle, padding: 28, position: 'sticky', top: 96 }}>
                <h3 style={{ color: textPrimary, fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Order Summary</h3>

                {/* Item list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                  {items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: textMuted }}>{item.name}</span>
                      <span style={{ color: textSecondary, fontWeight: 500 }}>{cs}{item.fee}</span>
                    </div>
                  ))}
                </div>

                {/* ═══ Coupon Section ═══ */}
                <div style={{
                  borderTop: `1px solid ${borderSubtle}`,
                  paddingTop: 16,
                  marginBottom: 16,
                }}>
                  <label style={{ color: textMuted, fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>🏷️ Have a coupon?</label>
                  {couponData ? (
                    // Coupon applied state
                    <div style={{
                      padding: '12px 14px', borderRadius: 12,
                      background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(16,185,129,0.12)', color: '#059669', fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }}>{couponData.code}</span>
                          <span style={{ color: '#059669', fontSize: 12, fontWeight: 600 }}>Applied!</span>
                        </div>
                        <div style={{ color: '#059669', fontSize: 12, marginTop: 4 }}>
                          You save <strong>{cs}{couponData.discount_amount}</strong>
                          {couponData.discount_type === 'percentage' && ` (${couponData.discount_value}% off)`}
                        </div>
                      </div>
                      <button onClick={removeCoupon} style={{
                        width: 28, height: 28, borderRadius: 8, border: 'none',
                        background: 'rgba(239,68,68,0.08)', color: '#dc2626', fontSize: 14,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>✕</button>
                    </div>
                  ) : (
                    // Coupon input
                    <div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          value={couponCode}
                          onChange={e => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                          placeholder="Enter coupon code"
                          style={{
                            flex: 1, padding: '10px 14px', borderRadius: 10,
                            border: `1px solid ${couponError ? 'rgba(239,68,68,0.3)' : borderSubtle}`,
                            background: isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc',
                            color: textPrimary, fontSize: 13, fontWeight: 600,
                            outline: 'none', transition: 'border-color 0.2s',
                            letterSpacing: 1, textTransform: 'uppercase',
                          }}
                        />
                        <button onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()}
                          style={{
                            padding: '10px 16px', borderRadius: 10, border: 'none',
                            background: couponLoading ? '#94a3b8' : 'linear-gradient(135deg, #059669, #10b981)',
                            color: '#fff', fontSize: 12, fontWeight: 700,
                            cursor: couponLoading ? 'not-allowed' : 'pointer',
                            whiteSpace: 'nowrap', transition: 'all 0.2s',
                          }}>
                          {couponLoading ? '...' : 'Apply'}
                        </button>
                      </div>
                      {couponMsg && (
                        <div style={{
                          marginTop: 8, padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                          background: couponError ? 'rgba(239,68,68,0.06)' : 'rgba(16,185,129,0.06)',
                          color: couponError ? '#dc2626' : '#059669',
                          border: `1px solid ${couponError ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)'}`,
                        }}>
                          {couponError ? '⚠️ ' : '✅ '}{couponMsg}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Subtotal & Discount & Total */}
                <div style={{
                  borderTop: `1px solid ${borderSubtle}`,
                  paddingTop: 16,
                  marginBottom: 24,
                }}>
                  {couponData && (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: textMuted, fontSize: 13 }}>Subtotal</span>
                        <span style={{ color: textSecondary, fontSize: 13 }}>{cs}{subtotal}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ color: '#059669', fontSize: 13, fontWeight: 600 }}>Discount ({couponData.code})</span>
                        <span style={{ color: '#059669', fontSize: 13, fontWeight: 700 }}>-{cs}{discount}</span>
                      </div>
                    </>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: textPrimary, fontWeight: 700, fontSize: 15 }}>Total</span>
                    <div style={{ textAlign: 'right' }}>
                      {couponData && <span style={{ color: textFaint, fontSize: 13, textDecoration: 'line-through', marginRight: 8 }}>{cs}{subtotal}</span>}
                      <span style={{ color: textPrimary, fontWeight: 800, fontSize: 22 }}>{cs}{total}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div style={{ marginBottom: 24 }}>
                  <label style={{ color: textMuted, fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 12 }}>Payment Method</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { id: 'razorpay', label: 'Razorpay', desc: 'UPI, Cards, NetBanking' },
                      { id: 'stripe', label: 'Stripe', desc: 'International Cards' },
                    ].map(pm => (
                      <button key={pm.id} onClick={() => setPaymentMethod(pm.id)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '14px 16px',
                          borderRadius: 14,
                          border: `1px solid ${paymentMethod === pm.id ? activeGatewayBorder : inactiveGatewayBorder}`,
                          background: paymentMethod === pm.id ? activeGatewayBg : inactiveGatewayBg,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          textAlign: 'left',
                        }}
                        onMouseEnter={e => { if (paymentMethod !== pm.id) e.currentTarget.style.borderColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(99,102,241,0.12)'; }}
                        onMouseLeave={e => { if (paymentMethod !== pm.id) e.currentTarget.style.borderColor = inactiveGatewayBorder; }}
                      >
                        <div style={{
                          width: 18, height: 18, borderRadius: '50%',
                          border: `2px solid ${paymentMethod === pm.id ? '#818cf8' : (isDark ? '#535c99' : '#858bb8')}`,
                          background: paymentMethod === pm.id ? '#6366f1' : 'transparent',
                          transition: 'all 0.2s',
                          flexShrink: 0,
                        }} />
                        <div>
                          <div style={{ color: textPrimary, fontSize: 14, fontWeight: 600 }}>{pm.label}</div>
                          <div style={{ color: textFaint, fontSize: 12, marginTop: 1 }}>{pm.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                {payMsg && (
                  <div style={{
                    padding: '12px 16px', borderRadius: 12, marginBottom: 16, fontSize: 13, fontWeight: 500, lineHeight: 1.5,
                    background: payMsg.includes('successful') || payMsg.includes('🎉')
                      ? (isDark ? 'rgba(52,211,153,0.12)' : 'rgba(5,150,105,0.08)')
                      : payMsg.includes('cancelled')
                        ? (isDark ? 'rgba(251,191,36,0.1)' : 'rgba(245,158,11,0.06)')
                        : (isDark ? 'rgba(251,113,133,0.12)' : 'rgba(225,29,72,0.08)'),
                    color: payMsg.includes('successful') || payMsg.includes('🎉')
                      ? (isDark ? '#34d399' : '#059669')
                      : payMsg.includes('cancelled')
                        ? (isDark ? '#fbbf24' : '#d97706')
                        : (isDark ? '#fb7185' : '#e11d48'),
                    border: `1px solid ${payMsg.includes('successful') || payMsg.includes('🎉')
                      ? 'rgba(52,211,153,0.15)'
                      : payMsg.includes('cancelled')
                        ? 'rgba(251,191,36,0.15)'
                        : 'rgba(251,113,133,0.15)'}`,
                  }}>
                    {payMsg}
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Link href="/apply" style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    padding: '16px 24px',
                    fontSize: 15,
                    fontWeight: 700,
                    border: 'none',
                    borderRadius: 14,
                    cursor: 'pointer',
                    background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)',
                    color: 'white',
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(29,93,155,0.3)',
                    transition: 'all 0.3s',
                  }}>
                    📝 Fill Application & Pay →
                  </Link>

                  <button onClick={handlePay} disabled={paying || items.length === 0}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    padding: '14px 24px',
                    fontSize: 14,
                    fontWeight: 600,
                    border: `1px solid ${cardBorder}`,
                    borderRadius: 14,
                    cursor: paying ? 'not-allowed' : 'pointer',
                    background: 'transparent',
                    color: textSecondary,
                    transition: 'all 0.3s',
                    opacity: paying ? 0.7 : 1,
                  }}>
                    {paying ? 'Processing...' : `Or Pay ${cs}${total} Directly`}
                  </button>
                </div>

                <p style={{ color: textFaint, fontSize: 12, textAlign: 'center', marginTop: 12 }}>
                  🔒 Secure payment powered by {paymentMethod === 'razorpay' ? 'Razorpay' : 'Stripe'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />

      <style jsx>{`
        @media (max-width: 1024px) {
          main > div > div > div:last-child {
            grid-template-columns: 1fr !important;
          }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}
