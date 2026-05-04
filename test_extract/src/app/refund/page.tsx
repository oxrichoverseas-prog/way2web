'use client';
import Link from 'next/link';

export default function RefundPage() {
  const S = {
    page: { minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 100, paddingBottom: 80 } as React.CSSProperties,
    container: { maxWidth: 860, margin: '0 auto', padding: '0 24px' } as React.CSSProperties,
    hero: { textAlign: 'center', marginBottom: 48 } as React.CSSProperties,
    badge: { display: 'inline-block', padding: '6px 16px', borderRadius: 20, background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.15)', fontSize: 12, fontWeight: 700, color: '#d97706', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 } as React.CSSProperties,
    title: { fontSize: 36, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: -0.5 } as React.CSSProperties,
    subtitle: { fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8 } as React.CSSProperties,
    card: { background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-subtle)', padding: '40px 44px', marginBottom: 24, transition: 'box-shadow 0.3s' } as React.CSSProperties,
    sectionTitle: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 } as React.CSSProperties,
    text: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.9, marginBottom: 16 } as React.CSSProperties,
    list: { paddingLeft: 20, marginBottom: 16 } as React.CSSProperties,
    li: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 2, marginBottom: 4 } as React.CSSProperties,
    highlight: { background: 'rgba(29,93,155,0.06)', border: '1px solid rgba(29,93,155,0.1)', borderRadius: 12, padding: '16px 20px', marginBottom: 16 } as React.CSSProperties,
    table: { width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 13 } as React.CSSProperties,
    th: { textAlign: 'left', padding: '12px 14px', background: 'var(--bg-hover)', color: 'var(--text-primary)', fontWeight: 700, borderBottom: '1px solid var(--border-subtle)' } as React.CSSProperties,
    td: { padding: '12px 14px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' } as React.CSSProperties,
    nav: { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' } as React.CSSProperties,
    navLink: { padding: '10px 24px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' } as React.CSSProperties,
  };

  return (
    <div style={S.page}>
      <div style={S.container}>
        <div style={S.hero}>
          <span style={S.badge}>Refund</span>
          <h1 style={S.title}>Refund & Cancellation Policy</h1>
          <p style={S.subtitle}>We want you to be fully satisfied with our services. Please review our refund policy below to understand the terms and conditions.</p>
        </div>

        {/* Overview */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>📌</span> 1. Overview</h2>
          <p style={S.text}>
            Way2Vidyalaya is committed to ensuring a fair and transparent refund process. This policy outlines the circumstances under which refunds may be granted for services availed through our platform. We encourage you to review this policy before making any payment.
          </p>
          <div style={S.highlight}>
            <p style={{ ...S.text, marginBottom: 0, fontWeight: 600, color: 'var(--text-primary)' }}>
              💡 Key Principle: Refund eligibility depends on the type of service, the stage of processing, and the reason for the refund request.
            </p>
          </div>
        </div>

        {/* Fee Types */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>💰</span> 2. Fee Types & Refund Eligibility</h2>
          <p style={S.text}>The following table outlines the refund eligibility for different fee types:</p>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Fee Type</th>
                <th style={S.th}>Refundable?</th>
                <th style={S.th}>Conditions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>Platform Service Fee</td>
                <td style={{ ...S.td, color: '#059669', fontWeight: 600 }}>Partially</td>
                <td style={S.td}>Refundable if no application has been submitted</td>
              </tr>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>Application Processing Fee</td>
                <td style={{ ...S.td, color: '#dc2626', fontWeight: 600 }}>Non-refundable</td>
                <td style={S.td}>Once the application has been submitted to the university</td>
              </tr>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>University Application Fee</td>
                <td style={{ ...S.td, color: '#dc2626', fontWeight: 600 }}>Non-refundable</td>
                <td style={S.td}>Collected on behalf of universities; governed by their policies</td>
              </tr>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>Consultation Fee</td>
                <td style={{ ...S.td, color: '#059669', fontWeight: 600 }}>Refundable</td>
                <td style={S.td}>If cancelled 24+ hours before the scheduled session</td>
              </tr>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>Counseling Package</td>
                <td style={{ ...S.td, color: '#d97706', fontWeight: 600 }}>Pro-rata</td>
                <td style={S.td}>Refund for unused sessions within the package</td>
              </tr>
              <tr>
                <td style={{ ...S.td, fontWeight: 600 }}>Document Verification Fee</td>
                <td style={{ ...S.td, color: '#dc2626', fontWeight: 600 }}>Non-refundable</td>
                <td style={S.td}>Once the verification process has been initiated</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Refund Scenarios */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>✅</span> 3. When You Are Eligible for a Refund</h2>
          <p style={S.text}>You may be eligible for a full or partial refund in the following scenarios:</p>
          <ul style={S.list}>
            <li style={S.li}><strong>Duplicate Payment</strong> — If you were charged multiple times for the same service</li>
            <li style={S.li}><strong>Technical Error</strong> — If a payment was processed due to a platform technical issue</li>
            <li style={S.li}><strong>Service Not Rendered</strong> — If we were unable to provide the service you paid for</li>
            <li style={S.li}><strong>Pre-Submission Cancellation</strong> — If you cancel before your application has been submitted to the university</li>
            <li style={S.li}><strong>University Program Cancellation</strong> — If the university cancels the program you applied for</li>
            <li style={S.li}><strong>Visa Rejection</strong> — Partial refund for platform service fees if your visa is rejected (documentation required)</li>
          </ul>
        </div>

        {/* Non-Refundable */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>❌</span> 4. Non-Refundable Scenarios</h2>
          <p style={S.text}>Refunds will NOT be provided in the following cases:</p>
          <ul style={S.list}>
            <li style={S.li}>Application has already been submitted to and processed by the university</li>
            <li style={S.li}>Admission offer was made but you chose not to accept it</li>
            <li style={S.li}>You provided incorrect or fraudulent information leading to application rejection</li>
            <li style={S.li}>Change of mind after payment without a valid reason</li>
            <li style={S.li}>Dissatisfaction with university admission decisions (not controlled by Way2Vidyalaya)</li>
            <li style={S.li}>Failure to meet university eligibility criteria disclosed before application</li>
            <li style={S.li}>Consultation sessions attended or not cancelled within the required timeframe</li>
          </ul>
        </div>

        {/* Process */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>📝</span> 5. How to Request a Refund</h2>
          <p style={S.text}>To initiate a refund request, follow these steps:</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>
            {[
              { step: '1', title: 'Submit Request', desc: 'Email refunds@way2vidyalaya.com with your order ID, payment receipt, and reason for refund.' },
              { step: '2', title: 'Review Period', desc: 'Our team will review your request within 3-5 business days.' },
              { step: '3', title: 'Decision', desc: 'You will receive an email with the decision — approved, partially approved, or denied.' },
              { step: '4', title: 'Processing', desc: 'Approved refunds are processed within 7-10 business days to the original payment method.' },
            ].map(s => (
              <div key={s.step} style={{ padding: 20, borderRadius: 12, background: 'var(--bg-hover)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontWeight: 800, fontSize: 15 }}>{s.step}</div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{s.title}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>⏱️</span> 6. Refund Timeline</h2>
          <p style={S.text}>Once a refund is approved:</p>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Payment Method</th>
                <th style={S.th}>Refund Timeline</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style={{ ...S.td, fontWeight: 600 }}>Credit/Debit Card</td><td style={S.td}>5-7 business days</td></tr>
              <tr><td style={{ ...S.td, fontWeight: 600 }}>UPI / Net Banking</td><td style={S.td}>3-5 business days</td></tr>
              <tr><td style={{ ...S.td, fontWeight: 600 }}>Digital Wallet</td><td style={S.td}>2-3 business days</td></tr>
              <tr><td style={{ ...S.td, fontWeight: 600 }}>International Transfer</td><td style={S.td}>10-15 business days</td></tr>
            </tbody>
          </table>
          <p style={{ ...S.text, fontStyle: 'italic', opacity: 0.8 }}>
            Note: Refund timelines may vary depending on your bank or payment provider. Way2Vidyalaya is not responsible for delays caused by third-party payment processors.
          </p>
        </div>

        {/* Cancellation */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>🚫</span> 7. Cancellation Policy</h2>
          <p style={S.text}>You may cancel your services under the following conditions:</p>
          <ul style={S.list}>
            <li style={S.li}><strong>Before Application Submission:</strong> Full cancellation with applicable refund as per the fee table above</li>
            <li style={S.li}><strong>After Application Submission:</strong> Cancellation is possible, but application and university fees are non-refundable</li>
            <li style={S.li}><strong>Consultation Booking:</strong> Cancel at least 24 hours before the session for a full refund; less than 24 hours — no refund</li>
            <li style={S.li}><strong>Counseling Package:</strong> Can be cancelled with a refund for unused sessions (administrative fee of ₹500 applies)</li>
          </ul>
        </div>

        {/* Disputes */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>⚖️</span> 8. Dispute Resolution</h2>
          <p style={S.text}>
            If you are unsatisfied with a refund decision, you may escalate the matter by writing to <strong>escalations@way2vidyalaya.com</strong> with supporting documents. Our senior management team will review escalated cases within 7 business days and provide a final decision. All disputes are subject to the jurisdiction of courts in Hyderabad, Telangana, India.
          </p>
        </div>

        {/* Contact */}
        <div style={S.card}>
          <h2 style={S.sectionTitle}><span>📧</span> 9. Contact Us</h2>
          <p style={S.text}>For refund-related queries:</p>
          <ul style={S.list}>
            <li style={S.li}>Email: refunds@way2vidyalaya.com</li>
            <li style={S.li}>Phone: +91 98765 43210</li>
            <li style={S.li}>Working Hours: Monday - Saturday, 9:00 AM - 6:00 PM IST</li>
            <li style={S.li}>Address: Way2Vidyalaya, Hyderabad, Telangana, India</li>
          </ul>
          <p style={{ ...S.text, fontStyle: 'italic', opacity: 0.8 }}>Last updated: March 2026</p>
        </div>

        <div style={S.nav}>
          <Link href="/terms" style={S.navLink}>📋 Terms & Conditions</Link>
          <Link href="/privacy" style={S.navLink}>🔒 Privacy Policy</Link>
          <Link href="/" style={S.navLink}>🏠 Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
