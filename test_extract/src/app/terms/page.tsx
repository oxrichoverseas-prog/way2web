'use client';
import Link from 'next/link';

export default function TermsPage() {
  const S = {
    page: { minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 100, paddingBottom: 80 } as React.CSSProperties,
    container: { maxWidth: 860, margin: '0 auto', padding: '0 24px' } as React.CSSProperties,
    hero: { textAlign: 'center', marginBottom: 48 } as React.CSSProperties,
    badge: { display: 'inline-block', padding: '6px 16px', borderRadius: 20, background: 'rgba(29,93,155,0.08)', border: '1px solid rgba(29,93,155,0.12)', fontSize: 12, fontWeight: 700, color: '#1D5D9B', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 16 } as React.CSSProperties,
    title: { fontSize: 36, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: -0.5 } as React.CSSProperties,
    subtitle: { fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.8 } as React.CSSProperties,
    card: { background: 'var(--bg-card)', borderRadius: 16, border: '1px solid var(--border-subtle)', padding: '40px 44px', marginBottom: 24, transition: 'box-shadow 0.3s' } as React.CSSProperties,
    sectionTitle: { fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 } as React.CSSProperties,
    text: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.9, marginBottom: 16 } as React.CSSProperties,
    list: { paddingLeft: 20, marginBottom: 16 } as React.CSSProperties,
    li: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 2, marginBottom: 4 } as React.CSSProperties,
    nav: { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' } as React.CSSProperties,
    navLink: { padding: '10px 24px', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' } as React.CSSProperties,
  };

  const sections = [
    {
      icon: '📋', title: '1. Acceptance of Terms',
      content: `By accessing and using Way2Vidyalaya ("the Platform"), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services. These terms apply to all visitors, users, students, and anyone who accesses the Platform.`
    },
    {
      icon: '🎓', title: '2. Services Provided',
      content: `Way2Vidyalaya is a global university application platform that enables students to:`,
      list: [
        'Browse and compare universities across multiple countries',
        'Apply to multiple universities through a single application form',
        'Track application status in real-time',
        'Access course information, fee structures, and eligibility details',
        'Receive consultation and counseling services for admissions',
        'Make payments for application fees and related services',
      ]
    },
    {
      icon: '👤', title: '3. User Accounts & Registration',
      content: `To use certain features of the Platform, you must register and create an account. You agree to:`,
      list: [
        'Provide accurate, current, and complete information during registration',
        'Maintain the security and confidentiality of your login credentials',
        'Accept responsibility for all activities under your account',
        'Notify us immediately of any unauthorized use of your account',
        'Not create multiple accounts for deceptive purposes',
      ],
      extra: 'We reserve the right to suspend or terminate accounts that violate these terms or provide false information.'
    },
    {
      icon: '📄', title: '4. Application Process',
      content: `When you submit applications through Way2Vidyalaya:`,
      list: [
        'You are responsible for the accuracy of all information provided in your applications',
        'Submission of an application does not guarantee admission to any university',
        'Way2Vidyalaya acts as a facilitator and does not make admission decisions',
        'Universities reserve the right to accept or reject applications at their discretion',
        'Processing times may vary depending on the university and program',
        'Additional documents or information may be requested during the process',
      ]
    },
    {
      icon: '💳', title: '5. Payments & Fees',
      content: `Regarding payments made through the Platform:`,
      list: [
        'Application processing fees are non-refundable once the application has been submitted to the university',
        'Platform service charges are clearly displayed before payment',
        'All payments are processed through secure, encrypted payment gateways (Razorpay/Stripe)',
        'You agree to pay all applicable fees associated with your use of the services',
        'Fee structures may vary by university, program, and country',
        'Currency conversions are based on prevailing exchange rates at the time of transaction',
      ]
    },
    {
      icon: '🔒', title: '6. Intellectual Property',
      content: `All content on the Platform, including but not limited to text, graphics, logos, icons, images, software, and compilations, is the property of Way2Vidyalaya or its content suppliers and is protected by intellectual property laws. You may not reproduce, distribute, modify, or create derivative works without express written permission.`
    },
    {
      icon: '⚠️', title: '7. Prohibited Activities',
      content: `You agree not to:`,
      list: [
        'Use the Platform for any unlawful purpose or in violation of any applicable laws',
        'Submit false, misleading, or fraudulent information in applications',
        'Attempt to gain unauthorized access to any part of the Platform',
        'Interfere with or disrupt the Platform or servers connected to the Platform',
        'Use automated tools (bots, scrapers) to access the Platform without permission',
        'Harass, abuse, or harm other users or staff members',
        'Upload malicious code, viruses, or harmful data to the Platform',
      ]
    },
    {
      icon: '🛡️', title: '8. Limitation of Liability',
      content: `Way2Vidyalaya shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the Platform. Our total liability shall not exceed the amount paid by you for the services in the twelve (12) months preceding the claim. We are not responsible for any decisions made by universities regarding admissions.`
    },
    {
      icon: '✏️', title: '9. Modifications to Terms',
      content: `We reserve the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting on the Platform. Your continued use of the Platform after any changes constitutes acceptance of the new terms. We encourage you to review these terms periodically.`
    },
    {
      icon: '⚖️', title: '10. Governing Law & Disputes',
      content: `These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with these terms shall be subject to the exclusive jurisdiction of the courts in Hyderabad, Telangana, India.`
    },
    {
      icon: '📧', title: '11. Contact Us',
      content: `If you have any questions about these Terms and Conditions, please contact us at:`,
      list: [
        'Email: legal@way2vidyalaya.com',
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
          <span style={S.badge}>Legal</span>
          <h1 style={S.title}>Terms & Conditions</h1>
          <p style={S.subtitle}>Please read these terms carefully before using Way2Vidyalaya. By using our platform, you agree to be bound by these terms.</p>
        </div>

        {sections.map((s, i) => (
          <div key={i} style={S.card}>
            <h2 style={S.sectionTitle}><span>{s.icon}</span> {s.title}</h2>
            <p style={S.text}>{s.content}</p>
            {s.list && (
              <ul style={S.list}>
                {s.list.map((item, j) => <li key={j} style={S.li}>{item}</li>)}
              </ul>
            )}
            {s.extra && <p style={{ ...S.text, fontStyle: 'italic', opacity: 0.8 }}>{s.extra}</p>}
          </div>
        ))}

        <div style={S.nav}>
          <Link href="/privacy" style={S.navLink}>🔒 Privacy Policy</Link>
          <Link href="/refund" style={S.navLink}>💰 Refund Policy</Link>
          <Link href="/" style={S.navLink}>🏠 Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
