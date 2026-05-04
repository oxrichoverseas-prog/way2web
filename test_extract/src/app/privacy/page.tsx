'use client';
import Link from 'next/link';

export default function PrivacyPage() {
  const S = {
    page: { minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 100, paddingBottom: 80 } as React.CSSProperties,
    container: { maxWidth: 860, margin: '0 auto', padding: '0 24px' } as React.CSSProperties,
    hero: { textAlign: 'center', marginBottom: 48 } as React.CSSProperties,
    badge: { display: 'inline-block', padding: '6px 16px', borderRadius: 20, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.12)', fontSize: 12, fontWeight: 700, color: '#059669', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 } as React.CSSProperties,
    title: { fontSize: 36, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: -0.5 } as React.CSSProperties,
    subtitle: { fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8 } as React.CSSProperties,
    card: { background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-subtle)', padding: '40px 44px', marginBottom: 24, transition: 'box-shadow 0.3s' } as React.CSSProperties,
    sectionTitle: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 } as React.CSSProperties,
    text: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.9, marginBottom: 16 } as React.CSSProperties,
    list: { paddingLeft: 20, marginBottom: 16 } as React.CSSProperties,
    li: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 2, marginBottom: 4 } as React.CSSProperties,
    table: { width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 13 } as React.CSSProperties,
    th: { textAlign: 'left', padding: '10px 14px', background: 'var(--bg-hover)', color: 'var(--text-primary)', fontWeight: 700, borderBottom: '1px solid var(--border-subtle)' } as React.CSSProperties,
    td: { padding: '10px 14px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' } as React.CSSProperties,
    nav: { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' } as React.CSSProperties,
    navLink: { padding: '10px 24px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' } as React.CSSProperties,
  };

  const sections = [
    {
      icon: '🔍', title: '1. Information We Collect',
      content: `We collect information that you provide directly to us, as well as information collected automatically when you use our Platform.`,
      subsections: [
        {
          subtitle: 'Personal Information',
          list: [
            'Full name, email address, phone number, and date of birth',
            'Residential and permanent address',
            'Educational qualifications and academic records',
            'Passport details and nationality (for international applications)',
            'Financial information for fee payments',
            'Photographs and identity documents',
          ]
        },
        {
          subtitle: 'Application Data',
          list: [
            'University preferences and course selections',
            'Application forms and supporting documents',
            'Communication history with counselors',
            'Application status and history',
          ]
        },
        {
          subtitle: 'Automatically Collected Data',
          list: [
            'IP address, browser type, and device information',
            'Pages visited, time spent, and navigation patterns',
            'Cookies and similar tracking technologies',
            'Referral source and search queries',
          ]
        }
      ]
    },
    {
      icon: '🎯', title: '2. How We Use Your Information',
      content: `We use the collected information for the following purposes:`,
      list: [
        'Processing and managing your university applications',
        'Communicating with you about your applications and services',
        'Providing personalized university and course recommendations',
        'Processing payments and managing financial transactions',
        'Verifying your identity and preventing fraud',
        'Improving our Platform, services, and user experience',
        'Sending newsletters, updates, and promotional materials (with your consent)',
        'Complying with legal obligations and regulatory requirements',
        'Resolving disputes and enforcing our terms',
      ]
    },
    {
      icon: '🤝', title: '3. Information Sharing',
      content: `We may share your information with:`,
      list: [
        'Universities and educational institutions where you apply — to process your applications',
        'Payment processors (Razorpay, Stripe) — to process your transactions securely',
        'Counseling partners — to provide admission guidance (with your consent)',
        'Government and regulatory bodies — when required by law',
        'Service providers — who help us operate and improve the Platform',
      ],
      extra: 'We do NOT sell your personal data to third parties for marketing purposes.'
    },
    {
      icon: '🔐', title: '4. Data Security',
      content: `We implement robust security measures to protect your information:`,
      list: [
        'SSL/TLS encryption for all data transmitted between your browser and our servers',
        'Encrypted storage of sensitive personal data and passwords',
        'Regular security audits and vulnerability assessments',
        'Role-based access controls limiting employee access to personal data',
        'Secure payment processing through PCI-DSS compliant gateways',
        'Regular data backups stored in secure, encrypted environments',
      ],
      extra: 'While we strive to protect your data, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security.'
    },
    {
      icon: '🍪', title: '5. Cookies & Tracking',
      content: `We use cookies and similar technologies to enhance your experience:`,
      tableData: [
        { type: 'Essential', purpose: 'Authentication, security, and basic functionality', duration: 'Session' },
        { type: 'Functional', purpose: 'Remember preferences and settings', duration: '1 year' },
        { type: 'Analytics', purpose: 'Understand user behavior and improve services', duration: '2 years' },
        { type: 'Marketing', purpose: 'Deliver relevant advertisements (with consent)', duration: '90 days' },
      ],
      extra: 'You can manage cookie preferences through your browser settings. Disabling essential cookies may affect Platform functionality.'
    },
    {
      icon: '✊', title: '6. Your Rights',
      content: `You have the following rights regarding your personal data:`,
      list: [
        'Right to Access — Request a copy of the personal data we hold about you',
        'Right to Rectification — Request correction of inaccurate or incomplete data',
        'Right to Erasure — Request deletion of your data (subject to legal obligations)',
        'Right to Restrict Processing — Limit how we process your data',
        'Right to Data Portability — Receive your data in a structured, machine-readable format',
        'Right to Object — Object to processing based on legitimate interests',
        'Right to Withdraw Consent — Withdraw consent at any time for consent-based processing',
      ],
      extra: 'To exercise any of these rights, contact us at privacy@way2vidyalaya.com. We will respond within 30 days.'
    },
    {
      icon: '📦', title: '7. Data Retention',
      content: `We retain your personal data for as long as necessary to fulfill the purposes for which it was collected:`,
      list: [
        'Active account data — retained while your account is active',
        'Application data — retained for 5 years after the last application',
        'Payment records — retained for 7 years as required by tax laws',
        'Communication logs — retained for 3 years',
        'Analytics data — retained in anonymized form indefinitely',
      ],
      extra: 'You can request deletion of your account and associated data at any time, subject to legal retention requirements.'
    },
    {
      icon: '👶', title: '8. Children\'s Privacy',
      content: `Way2Vidyalaya does not knowingly collect personal information from children under 16 years of age. If we become aware that we have collected data from a child under 16, we will promptly delete it. If you believe a child under 16 has provided us with personal data, please contact us immediately.`
    },
    {
      icon: '🌍', title: '9. International Data Transfers',
      content: `Your data may be transferred to and processed in countries other than your own. When transferring data internationally, we ensure appropriate safeguards are in place, including standard contractual clauses and compliance with applicable data protection regulations such as GDPR and India's Digital Personal Data Protection Act.`
    },
    {
      icon: '📧', title: '10. Contact Us',
      content: `For privacy-related queries or to exercise your rights:`,
      list: [
        'Data Protection Officer: privacy@way2vidyalaya.com',
        'Phone: +91 98765 43210',
        'Address: Way2Vidyalaya, Hyderabad, Telangana, India',
      ],
      extra: 'Last updated: March 2026'
    },
  ];

  return (
    <div style={S.page}>
      <div style={S.container}>
        <div style={S.hero}>
          <span style={S.badge}>Privacy</span>
          <h1 style={S.title}>Privacy Policy</h1>
          <p style={S.subtitle}>We are committed to protecting your privacy. This policy explains how we collect, use, store, and protect your personal information.</p>
        </div>

        {sections.map((s, i) => (
          <div key={i} style={S.card}>
            <h2 style={S.sectionTitle}><span>{s.icon}</span> {s.title}</h2>
            <p style={S.text}>{s.content}</p>
            {s.subsections && s.subsections.map((sub, k) => (
              <div key={k} style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{sub.subtitle}</h3>
                <ul style={S.list}>
                  {sub.list.map((item, j) => <li key={j} style={S.li}>{item}</li>)}
                </ul>
              </div>
            ))}
            {s.list && !s.subsections && (
              <ul style={S.list}>
                {s.list.map((item, j) => <li key={j} style={S.li}>{item}</li>)}
              </ul>
            )}
            {s.tableData && (
              <table style={S.table}>
                <thead><tr>
                  <th style={S.th}>Cookie Type</th>
                  <th style={S.th}>Purpose</th>
                  <th style={S.th}>Duration</th>
                </tr></thead>
                <tbody>
                  {s.tableData.map((row, j) => (
                    <tr key={j}>
                      <td style={{ ...S.td, fontWeight: 600 }}>{row.type}</td>
                      <td style={S.td}>{row.purpose}</td>
                      <td style={S.td}>{row.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {s.extra && <p style={{ ...S.text, fontStyle: 'italic', opacity: 0.8 }}>{s.extra}</p>}
          </div>
        ))}

        <div style={S.nav}>
          <Link href="/terms" style={S.navLink}>📋 Terms & Conditions</Link>
          <Link href="/refund" style={S.navLink}>💰 Refund Policy</Link>
          <Link href="/" style={S.navLink}>🏠 Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
