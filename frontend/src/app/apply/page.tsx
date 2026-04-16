'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://way2vidyalaya.in/api';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const courseOptions = ['B.Tech', 'BBA', 'BCA', 'B.TECH + M.TECH (INTEGRATED 5 YEARS COURSE)', 'BBA + MBA (Integrated)', 'Other'];

const specializationOptions = [
  '-- Computer & IT --',
  'Computer Science Engineering (CSE)',
  'CSE – Artificial Intelligence & Machine Learning (AI & ML)',
  'CSE – Data Science',
  'CSE – Cyber Security',
  'CSE – Internet of Things (IoT)',
  'Information Technology (IT)',
  'Software Engineering',
  '-- Electronics & Electrical --',
  'Electronics and Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Electronics & Instrumentation Engineering (EIE)',
  'VLSI & Embedded Systems',
  '-- Mechanical & Manufacturing --',
  'Mechanical Engineering (ME)',
  'Mechatronics',
  'Automobile Engineering',
  'Robotics & Automation',
  'Manufacturing Engineering',
  '-- Civil & Architecture --',
  'Civil Engineering',
  'Construction Engineering & Management',
  'Architectural Engineering',
  '-- Chemical & Related Fields --',
  'Chemical Engineering',
  'Biochemical Engineering',
  'Petroleum Engineering',
  'Food Technology',
  '-- Biotechnology & Life Sciences --',
  'Biotechnology',
  'Biomedical Engineering',
  'Genetic Engineering',
  '-- Other Emerging Specializations --',
  'Aerospace Engineering',
  'Aeronautical Engineering',
  'Marine Engineering',
  'Mining Engineering',
  'Environmental Engineering',
  'Other',
];

const admissionModes = ['Direct Admission / Management', 'Entrance Exam', 'JEE Mains', 'NRI / International Admission', 'Other'];
const streamOptions = ['MPC', 'BIPC', 'CEC', 'Other'];

interface FormData {
  full_name: string; date_of_birth: string; gender: string; nationality: string;
  resident_status: string; aadhar_number: string; email: string; mobile_numbers: string;
  alternate_mobile: string; permanent_address: string; correspondence_address: string;
  father_name: string; father_occupation: string; father_mobile: string; father_email: string;
  mother_name: string; mother_contact: string;
  tenth_school: string; tenth_board: string; tenth_year: string; tenth_percentage: string;
  twelfth_school: string; twelfth_board: string; twelfth_year: string; twelfth_stream: string;
  twelfth_first_year_marks: string; twelfth_total_percentage: string;
  universities_count: string; university_1: string; university_2: string; university_3: string;
  university_4: string; university_5: string; university_6: string; university_7: string;
  university_8: string; university_9: string; university_10: string;
  course_preference: string; specialization: string; admission_mode: string;
  hostel_requirement: string; declaration_agreed: boolean;
  student_signature: string; parent_signature: string;
  gender_other: string; resident_other: string; stream_other: string;
  course_other: string; specialization_other: string; admission_other: string; hostel_other: string;
  reference_by: string;
}

const initialForm: FormData = {
  full_name: '', date_of_birth: '', gender: '', nationality: '', resident_status: '', aadhar_number: '',
  email: '', mobile_numbers: '', alternate_mobile: '', permanent_address: '', correspondence_address: '',
  father_name: '', father_occupation: '', father_mobile: '', father_email: '',
  mother_name: '', mother_contact: '',
  tenth_school: '', tenth_board: '', tenth_year: '', tenth_percentage: '',
  twelfth_school: '', twelfth_board: '', twelfth_year: '', twelfth_stream: '',
  twelfth_first_year_marks: '', twelfth_total_percentage: '',
  universities_count: '', university_1: '', university_2: '', university_3: '',
  university_4: '', university_5: '', university_6: '', university_7: '',
  university_8: '', university_9: '', university_10: '',
  course_preference: '', specialization: '', admission_mode: '',
  hostel_requirement: '', declaration_agreed: false,
  student_signature: '', parent_signature: '',
  gender_other: '', resident_other: '', stream_other: '',
  course_other: '', specialization_other: '', admission_other: '', hostel_other: '',
  reference_by: '',
};

type FileFields = 'photo' | 'signature' | 'tenth_marksheet' | 'twelfth_marksheet' | 'transfer_certificate' | 'migration_certificate' | 'id_proof';

export default function ApplyPage() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [files, setFiles] = useState<Record<FileFields, File | null>>({
    photo: null, signature: null, tenth_marksheet: null, twelfth_marksheet: null,
    transfer_certificate: null, migration_certificate: null, id_proof: null,
  });
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ number: string; trackingId: string } | null>(null);
  const [error, setError] = useState('');
  const [paymentStep, setPaymentStep] = useState<'idle' | 'submitting' | 'paying' | 'confirming'>('idle');
  const [universities, setUniversities] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    fetch(`${API}/master-applications/universities-list`)
      .then(r => r.json())
      .then(d => { if (d.success) setUniversities(d.data); })
      .catch(() => {});
  }, []);

  const set = (key: keyof FormData, val: string | boolean) => setForm(p => ({ ...p, [key]: val }));
  const setFile = (key: FileFields, file: File | null) => setFiles(p => ({ ...p, [key]: file }));

  const steps = [
    { title: 'Personal & Address', icon: '👤' },
    { title: 'Academic & Program', icon: '📚' },
    { title: 'Documents & Declaration', icon: '📄' },
  ];

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.full_name) return 'Full Name is required';
      if (!form.date_of_birth) return 'Date of Birth is required';
      if (!form.gender && !form.gender_other) return 'Gender is required';
      if (!form.nationality) return 'Nationality is required';
      if (!form.resident_status && !form.resident_other) return 'Resident Status is required';
      if (!form.aadhar_number) return 'Aadhar Number is required';
      if (!form.email) return 'Email is required';
      if (!form.mobile_numbers) return 'Mobile Number is required';
      if (!form.permanent_address) return 'Permanent Address is required';
      if (!form.father_name) return 'Father/Guardian Name is required';
      if (!form.father_occupation) return 'Father/Guardian Occupation is required';
      if (!form.father_mobile) return 'Father/Guardian Mobile is required';
      if (!form.father_email) return 'Father/Guardian Email is required';
      if (!form.mother_name) return 'Mother Name is required';
    }
    if (s === 1) {
      if (!form.tenth_school) return '10th School Name is required';
      if (!form.tenth_board) return '10th Board Name is required';
      if (!form.tenth_year) return '10th Year of Passing is required';
      if (!form.tenth_percentage) return '10th Percentage / CGPA is required';
      if (!form.twelfth_school) return '12th School Name is required';
      if (!form.twelfth_board) return '12th Board Name is required';
      if (!form.twelfth_year) return '12th Year is required';
      if (!form.twelfth_stream && !form.stream_other) return '12th Stream is required';
      if (!form.twelfth_first_year_marks) return '12th 1st Year Marks is required';
      if (!form.twelfth_total_percentage) return '12th Total Percentage is required';
      if (!form.universities_count) return 'Number of universities is required';
      if (!form.university_1) return 'University-1 is required';
      if (!form.course_preference && !form.course_other) return 'Course Preference is required';
      if (!form.specialization && !form.specialization_other) return 'Specialization is required';
      if (!form.admission_mode && !form.admission_other) return 'Admission Mode is required';
    }
    if (s === 2) {
      if (!form.hostel_requirement && !form.hostel_other) return 'Hostel Requirement is required';
      if (!form.declaration_agreed) return 'You must agree to the declaration';
      if (!form.student_signature) return 'Student Signature is required';
    }
    return null;
  };

  const next = () => {
    const err = validateStep(step);
    if (err) { setError(err); return; }
    setError('');
    setStep(s => Math.min(s + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prev = () => { setError(''); setStep(s => Math.max(s - 1, 0)); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  // Calculate total fee based on number of universities
  const getApplicationFee = (): number => {
    const count = parseInt(form.universities_count) || 1;
    return count * 500; // ₹500 per university application
  };

  const handleSubmit = async () => {
    const err = validateStep(step);
    if (err) { setError(err); return; }
    setError('');
    setSubmitting(true);
    setPaymentStep('submitting');

    try {
      // Step 1: Submit form data
      const fd = new FormData();
      const finalData: Record<string, string> = {};
      Object.entries(form).forEach(([k, v]) => {
        if (typeof v === 'boolean') { finalData[k] = v ? 'true' : 'false'; }
        else { finalData[k] = v; }
      });
      if (form.gender === 'Other' && form.gender_other) finalData.gender = form.gender_other;
      if (form.resident_status === 'Other' && form.resident_other) finalData.resident_status = form.resident_other;
      if (form.twelfth_stream === 'Other' && form.stream_other) finalData.twelfth_stream = form.stream_other;
      if (form.course_preference === 'Other' && form.course_other) finalData.course_preference = form.course_other;
      if (form.specialization === 'Other' && form.specialization_other) finalData.specialization = form.specialization_other;
      if (form.admission_mode === 'Other' && form.admission_other) finalData.admission_mode = form.admission_other;
      if (form.hostel_requirement === 'Other' && form.hostel_other) finalData.hostel_requirement = form.hostel_other;

      Object.entries(finalData).forEach(([k, v]) => fd.append(k, v));
      Object.entries(files).forEach(([k, f]) => { if (f) fd.append(k, f); });

      // Send token if logged in so the backend can link application to student
      const submitHeaders: Record<string, string> = {};
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (token) submitHeaders['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API}/master-applications/submit`, { method: 'POST', headers: submitHeaders, body: fd });
      const data = await res.json();

      if (!data.success) {
        setError(data.message || 'Failed to submit application.');
        setSubmitting(false);
        setPaymentStep('idle');
        return;
      }

      const applicationId = data.data.id;
      const applicationNumber = data.data.application_number;
      const trackingId = data.data.tracking_id;
      const amount = getApplicationFee();

      // Step 2: Load Razorpay and open payment
      setPaymentStep('paying');
      const razorpayLoaded = await loadRazorpayScript();

      if (!razorpayLoaded) {
        setError('Failed to load payment gateway. Please refresh and try again.');
        setSubmitting(false);
        setPaymentStep('idle');
        return;
      }

      // Try to get Razorpay key
      let razorpayKeyId = '';
      try {
        const configRes = await fetch(`${API}/payments/config`);
        const configData = await configRes.json();
        if (configData.success && configData.data?.razorpay_key_id) {
          razorpayKeyId = configData.data.razorpay_key_id;
        }
      } catch {}

      // Try backend order creation if user is logged in
      let orderId = '';
      let paymentDbId = '';

      if (token && razorpayKeyId) {
        try {
          const orderRes = await fetch(`${API}/payments/razorpay/order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ amount, currency: 'INR', description: `Application fee - ${applicationNumber}` }),
          });
          const orderData = await orderRes.json();
          if (orderData.success && orderData.data) {
            orderId = orderData.data.order_id;
            paymentDbId = orderData.data.payment_id;
            if (orderData.data.key_id) razorpayKeyId = orderData.data.key_id;
          }
        } catch {}
      }

      if (!razorpayKeyId) {
        // No Razorpay key configured — skip payment, show success directly
        setPaymentStep('confirming');
        try {
          await fetch(`${API}/master-applications/payment-confirm`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ application_id: applicationId, amount: 0, razorpay_payment_id: 'FREE', razorpay_order_id: '' }),
          });
        } catch {}
        setSuccess({ number: applicationNumber, trackingId });
        setSubmitting(false);
        setPaymentStep('idle');
        return;
      }

      // Open Razorpay checkout
      const options: any = {
        key: razorpayKeyId,
        amount: orderId ? undefined : amount * 100,
        currency: 'INR',
        name: 'Way2Vidyalaya',
        description: `Application Fee - ${applicationNumber}`,
        ...(orderId ? { order_id: orderId } : {}),
        handler: async (response: any) => {
          // Step 3: Confirm payment
          setPaymentStep('confirming');
          try {
            // Verify with backend if we have order
            if (orderId && token) {
              await fetch(`${API}/payments/razorpay/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  payment_id: paymentDbId,
                }),
              });
            }
            // Confirm payment on master application
            await fetch(`${API}/master-applications/payment-confirm`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                application_id: applicationId,
                razorpay_payment_id: response.razorpay_payment_id || '',
                razorpay_order_id: response.razorpay_order_id || '',
                amount,
              }),
            });
            setSuccess({ number: applicationNumber, trackingId });
          } catch {
            setSuccess({ number: applicationNumber, trackingId });
          }
          setSubmitting(false);
          setPaymentStep('idle');
        },
        modal: {
          ondismiss: () => {
            setError('Payment was cancelled. Your application has been saved. You can complete payment later by contacting us.');
            setSubmitting(false);
            setPaymentStep('idle');
          },
        },
        prefill: { name: form.full_name, email: form.email, contact: form.mobile_numbers.split(',')[0]?.trim() },
        theme: { color: '#1D5D9B' },
        notes: { application_number: applicationNumber, application_id: String(applicationId) },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setError(`Payment failed: ${resp.error?.description || 'Unknown error'}. Your application is saved. Contact us to retry.`);
        setSubmitting(false);
        setPaymentStep('idle');
      });
      rzp.open();
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
      setPaymentStep('idle');
    }
  };

  // Styles
  const cardStyle: React.CSSProperties = {
    background: 'var(--bg-card, #fff)', borderRadius: 20, padding: '32px 28px',
    border: '1px solid var(--border-subtle, #e5e7eb)',
    boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary, #374151)',
    marginBottom: 6,
  };
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14,
    border: '1px solid var(--border-subtle, #d1d5db)', background: 'var(--bg-secondary, #f9fafb)',
    color: 'var(--text-primary, #111)', outline: 'none', transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  };
  const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer', appearance: 'auto' as any };
  const requiredStar = <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>;

  const RadioGroup = ({ label, name, options, value, onChange, otherKey }: {
    label: string; name: string; options: string[]; value: string;
    onChange: (v: string) => void; otherKey?: keyof FormData;
  }) => (
    <div style={{ marginBottom: 20 }}>
      <label style={labelStyle}>{label} {requiredStar}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
        {options.map(opt => (
          <label key={opt} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12,
            border: `2px solid ${value === opt ? '#1D5D9B' : 'var(--border-subtle, #d1d5db)'}`,
            background: value === opt ? 'rgba(29,93,155,0.06)' : 'transparent',
            cursor: 'pointer', fontSize: 14, fontWeight: value === opt ? 600 : 400,
            color: value === opt ? '#1D5D9B' : 'var(--text-secondary, #374151)',
            transition: 'all 0.2s',
          }}>
            <input type="radio" name={name} value={opt} checked={value === opt}
              onChange={() => onChange(opt)}
              style={{ width: 16, height: 16, accentColor: '#1D5D9B' }} />
            {opt}
          </label>
        ))}
      </div>
      {value === 'Other' && otherKey && (
        <input style={{ ...inputStyle, marginTop: 10, maxWidth: 300 }} placeholder="Please specify..."
          value={form[otherKey] as string} onChange={e => set(otherKey, e.target.value)} />
      )}
    </div>
  );

  const FileUpload = ({ label, field, required = false }: { label: string; field: FileFields; required?: boolean }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={labelStyle}>{label} {required && requiredStar}</label>
      <div style={{
        border: `2px dashed ${files[field] ? '#1D5D9B' : 'var(--border-subtle, #d1d5db)'}`,
        borderRadius: 14, padding: '16px 20px', background: files[field] ? 'rgba(29,93,155,0.03)' : 'transparent',
        transition: 'all 0.2s', position: 'relative'
      }}>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
          onChange={e => setFile(field, e.target.files?.[0] || null)} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: files[field] ? 'rgba(29,93,155,0.1)' : 'rgba(107,114,128,0.1)',
            color: files[field] ? '#1D5D9B' : '#6b7280', fontSize: 18,
          }}>
            {files[field] ? '✅' : '📎'}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: files[field] ? '#1D5D9B' : 'var(--text-secondary, #555)' }}>
              {files[field] ? files[field]!.name : 'Click to upload'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted, #9ca3af)', marginTop: 2 }}>
              {files[field] ? `${(files[field]!.size / 1024 / 1024).toFixed(2)} MB` : 'PDF, JPG, PNG – Max 10 MB'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (success) {
    return (
      <>
        <Navbar />
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 20px 40px', background: 'var(--bg-primary, #f8fafc)' }}>
          <div style={{ ...cardStyle, maxWidth: 600, textAlign: 'center', padding: '48px 40px' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #34d399)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 36, boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}>✓</div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 8 }}>Application Submitted & Payment Done! 🎉</h1>
            <p style={{ fontSize: 15, color: 'var(--text-muted, #6b7280)', marginBottom: 24, lineHeight: 1.7 }}>
              Your master application has been received and payment confirmed.<br />
              Our team will process your applications and send receipts via WhatsApp.
            </p>

            <div className="apply-success-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'rgba(29,93,155,0.06)', borderRadius: 14, padding: '18px', border: '1px solid rgba(29,93,155,0.12)' }}>
                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Application No</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1D5D9B', letterSpacing: 1 }}>{success.number}</div>
              </div>
              <div style={{ background: 'rgba(16,185,129,0.06)', borderRadius: 14, padding: '18px', border: '1px solid rgba(16,185,129,0.12)' }}>
                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Tracking ID</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#10b981', letterSpacing: 2 }}>{success.trackingId}</div>
              </div>
            </div>

            <div style={{ background: 'rgba(251,191,36,0.06)', borderRadius: 14, padding: '16px 20px', marginBottom: 24, border: '1px solid rgba(251,191,36,0.15)', textAlign: 'left' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#d97706', marginBottom: 6 }}>📌 Save your Tracking ID!</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted, #6b7280)', lineHeight: 1.7 }}>
                Use <strong style={{ color: '#10b981', letterSpacing: 1 }}>{success.trackingId}</strong> to track your application status anytime at{' '}
                <Link href="/track" style={{ color: '#1D5D9B', fontWeight: 600 }}>way2vidyalaya.com/track</Link>
              </div>
            </div>

            <p style={{ fontSize: 13, color: 'var(--text-muted, #6b7280)', marginBottom: 24, lineHeight: 1.7 }}>
              📱 <strong>Next step:</strong> Send us a WhatsApp message with your tracking ID. We will complete all your preferred university applications and send you the official receipts.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={`https://wa.me/919999999999?text=Hi%2C%20my%20tracking%20ID%20is%20${success.trackingId}%20and%20application%20number%20is%20${success.number}`} target="_blank" rel="noopener noreferrer"
                style={{ padding: '12px 28px', background: 'linear-gradient(135deg, #25d366, #128c7e)', color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 16px rgba(37,211,102,0.3)' }}>
                💬 WhatsApp Us
              </a>
              <Link href="/track" style={{ padding: '12px 28px', background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: '#fff', borderRadius: 12, fontSize: 14, fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 16px rgba(29,93,155,0.3)' }}>
                🔍 Track Application
              </Link>
              <Link href="/" style={{ padding: '12px 28px', background: 'var(--bg-secondary, #f3f4f6)', color: 'var(--text-primary, #374151)', borderRadius: 12, fontSize: 14, fontWeight: 700, textDecoration: 'none', border: '1px solid var(--border-subtle, #d1d5db)' }}>
                ← Home
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary, #f8fafc)', paddingTop: 90, paddingBottom: 60 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #0c1426 0%, #1a2744 40%, #1D5D9B 100%)',
          padding: '48px 24px 52px', textAlign: 'center', marginBottom: 32,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(29,93,155,0.15)', filter: 'blur(60px)' }} />
          <div style={{ position: 'absolute', bottom: -30, left: -30, width: 150, height: 150, borderRadius: '50%', background: 'rgba(58,123,182,0.1)', filter: 'blur(40px)' }} />
          <div style={{ position: 'relative', zIndex: 1, maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 30, padding: '6px 18px 6px 12px', fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginBottom: 16, backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ background: '#10b981', width: 8, height: 8, borderRadius: '50%', display: 'inline-block' }} />
              Applications Open for 2025-26
            </div>
            <h1 style={{ fontSize: 30, fontWeight: 800, color: '#fff', marginBottom: 12, lineHeight: 1.3 }}>
              MASTER APPLICATION FORM
            </h1>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, maxWidth: 650, margin: '0 auto 8px' }}>
              Apply to top colleges with one single application @Way2Vidyalaya.<br />
              Fill this form once. Your details will be used to apply to multiple universities easily.
            </p>

          </div>
        </div>

        <div style={{ maxWidth: 780, margin: '0 auto', padding: '0 20px' }}>
          {/* Step Indicator */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 32, flexWrap: 'wrap' }}>
            {steps.map((s, i) => (
              <div key={i} onClick={() => { if (i < step) { setError(''); setStep(i); } }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 12,
                  background: i === step ? 'linear-gradient(135deg, #1D5D9B, #3A7BB6)' : i < step ? 'rgba(16,185,129,0.08)' : 'var(--bg-card, #fff)',
                  color: i === step ? '#fff' : i < step ? '#10b981' : 'var(--text-muted, #9ca3af)',
                  fontSize: 12, fontWeight: 600, cursor: i < step ? 'pointer' : 'default',
                  border: `1px solid ${i === step ? 'transparent' : i < step ? 'rgba(16,185,129,0.15)' : 'var(--border-subtle, #e5e7eb)'}`,
                  transition: 'all 0.3s',
                  boxShadow: i === step ? '0 4px 16px rgba(29,93,155,0.3)' : 'none',
                }}>
                <span>{i < step ? '✓' : s.icon}</span>
                <span className="step-label">{s.title}</span>
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '14px 20px', borderRadius: 14, marginBottom: 20, fontSize: 14, fontWeight: 500,
              background: 'rgba(239,68,68,0.06)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.12)',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 18 }}>⚠️</span> {error}
            </div>
          )}

          {/* Step 0: Personal Details */}
          {step === 0 && (
            <>
            <div style={cardStyle}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16 }}>👤</span>
                Personal Details
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div><label style={labelStyle}>Full Name (as per 10th certificate) {requiredStar}</label><input style={inputStyle} value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Enter your full name" /></div>
                <div><label style={labelStyle}>Date of Birth (DD/MM/YYYY) {requiredStar}</label><input style={inputStyle} type="date" value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)} /></div>
              </div>
              <div style={{ marginTop: 20 }}>
                <RadioGroup label="Gender" name="gender" options={['Male', 'Female', 'Other']} value={form.gender} onChange={v => set('gender', v)} otherKey="gender_other" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div><label style={labelStyle}>Nationality {requiredStar}</label><input style={inputStyle} value={form.nationality} onChange={e => set('nationality', e.target.value)} placeholder="e.g. Indian" /></div>
              </div>
              <div style={{ marginTop: 20 }}>
                <RadioGroup label="Resident Status" name="resident_status" options={['Indian', 'NRI', 'Other']} value={form.resident_status} onChange={v => set('resident_status', v)} otherKey="resident_other" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div><label style={labelStyle}>Aadhar Number {requiredStar}</label><input style={inputStyle} value={form.aadhar_number} onChange={e => set('aadhar_number', e.target.value)} placeholder="XXXX-XXXX-XXXX" /></div>
                <div><label style={labelStyle}>Email Address {requiredStar}</label><input style={inputStyle} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="your@email.com" /></div>
                <div><label style={labelStyle}>Mobile Numbers (Student & Parent) {requiredStar}</label><input style={inputStyle} value={form.mobile_numbers} onChange={e => set('mobile_numbers', e.target.value)} placeholder="e.g. 9876543210, 9876543211" /></div>
                <div><label style={labelStyle}>Alternate Mobile Number (Optional)</label><input style={inputStyle} value={form.alternate_mobile} onChange={e => set('alternate_mobile', e.target.value)} placeholder="Optional" /></div>
              </div>
            </div>

          {/* Step 1: Address & Parents */}
            <div style={{ ...cardStyle, marginTop: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16 }}>🏠</span>
                Address & Parent Details
              </h2>
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>📍 Address Details</h3>
                <div><label style={labelStyle}>Permanent Address (Street, City, State, PIN, Country) {requiredStar}</label><textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} value={form.permanent_address} onChange={e => set('permanent_address', e.target.value)} placeholder="Full permanent address" /></div>
                <div style={{ marginTop: 16 }}><label style={labelStyle}>Correspondence Address (if different)</label><textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={form.correspondence_address} onChange={e => set('correspondence_address', e.target.value)} placeholder="Leave blank if same as permanent" /></div>
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>👨‍👩‍👧 Parent / Guardian Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                  <div><label style={labelStyle}>Father / Guardian Name {requiredStar}</label><input style={inputStyle} value={form.father_name} onChange={e => set('father_name', e.target.value)} /></div>
                  <div><label style={labelStyle}>Father / Guardian Occupation {requiredStar}</label><input style={inputStyle} value={form.father_occupation} onChange={e => set('father_occupation', e.target.value)} /></div>
                  <div><label style={labelStyle}>Father / Guardian Mobile {requiredStar}</label><input style={inputStyle} value={form.father_mobile} onChange={e => set('father_mobile', e.target.value)} /></div>
                  <div><label style={labelStyle}>Father / Guardian Email {requiredStar}</label><input style={inputStyle} type="email" value={form.father_email} onChange={e => set('father_email', e.target.value)} /></div>
                  <div><label style={labelStyle}>Mother Name {requiredStar}</label><input style={inputStyle} value={form.mother_name} onChange={e => set('mother_name', e.target.value)} /></div>
                  <div><label style={labelStyle}>Mother Contact Number (Optional)</label><input style={inputStyle} value={form.mother_contact} onChange={e => set('mother_contact', e.target.value)} /></div>
                </div>
              </div>
            </div>
            </>
          )}

          {/* Step 1: Academic Info */}
          {step === 1 && (
            <>
            <div style={cardStyle}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16 }}>📚</span>
                Academic Information
              </h2>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>🔟 10th Class Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 28 }}>
                <div><label style={labelStyle}>10th School Name {requiredStar}</label><input style={inputStyle} value={form.tenth_school} onChange={e => set('tenth_school', e.target.value)} /></div>
                <div><label style={labelStyle}>10th Board Name {requiredStar}</label><input style={inputStyle} value={form.tenth_board} onChange={e => set('tenth_board', e.target.value)} placeholder="e.g. CBSE, State Board" /></div>
                <div><label style={labelStyle}>10th Year of Passing {requiredStar}</label><input style={inputStyle} value={form.tenth_year} onChange={e => set('tenth_year', e.target.value)} placeholder="e.g. 2023" /></div>
                <div><label style={labelStyle}>10th Percentage / CGPA {requiredStar}</label><input style={inputStyle} value={form.tenth_percentage} onChange={e => set('tenth_percentage', e.target.value)} placeholder="e.g. 92% or 9.2 CGPA" /></div>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>1️⃣2️⃣ 12th Class / Inter Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 20 }}>
                <div><label style={labelStyle}>12th School Name {requiredStar}</label><input style={inputStyle} value={form.twelfth_school} onChange={e => set('twelfth_school', e.target.value)} /></div>
                <div><label style={labelStyle}>12th Board Name {requiredStar}</label><input style={inputStyle} value={form.twelfth_board} onChange={e => set('twelfth_board', e.target.value)} /></div>
                <div><label style={labelStyle}>12th Year of Passing / Appearing {requiredStar}</label><input style={inputStyle} value={form.twelfth_year} onChange={e => set('twelfth_year', e.target.value)} placeholder="e.g. 2025" /></div>
              </div>
              <RadioGroup label="12th Stream" name="twelfth_stream" options={streamOptions} value={form.twelfth_stream} onChange={v => set('twelfth_stream', v)} otherKey="stream_other" />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div><label style={labelStyle}>12th 1st Year Marks {requiredStar}</label><input style={inputStyle} value={form.twelfth_first_year_marks} onChange={e => set('twelfth_first_year_marks', e.target.value)} /></div>
                <div><label style={labelStyle}>12th Total Percentage / Result Awaited {requiredStar}</label><input style={inputStyle} value={form.twelfth_total_percentage} onChange={e => set('twelfth_total_percentage', e.target.value)} placeholder="e.g. 88% or Result Awaited" /></div>
              </div>
            </div>

          {/* Step 3: Program Preferences */}
            <div style={{ ...cardStyle, marginTop: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16 }}>🎯</span>
                Program Preferences
              </h2>
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>How Many Universities/Colleges Do You Want To Apply {requiredStar}</label>
                <select style={selectStyle} value={form.universities_count} onChange={e => set('universities_count', e.target.value)}>
                  <option value="">Select...</option>
                  {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 20 }}>
                {Array.from({ length: parseInt(form.universities_count) || 0 }, (_, i) => {
                  const key = `university_${i + 1}` as keyof typeof form;
                  return (
                    <div key={i}>
                      <label style={labelStyle}>Interested University-{i + 1} {i === 0 ? requiredStar : ''}</label>
                      <select style={selectStyle} value={(form as any)[key] || ''} onChange={e => set(key, e.target.value)}>
                        <option value="">Select University...</option>
                        {universities.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
                        <option value="__other__">Other (type below)</option>
                      </select>
                      {(form as any)[key] === '__other__' && <input style={{ ...inputStyle, marginTop: 8 }} placeholder="Type university name" onChange={e => set(key, e.target.value)} />}
                    </div>
                  );
                })}
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Course Preference {requiredStar}</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {courseOptions.map(opt => (
                    <label key={opt} style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 12,
                      border: `2px solid ${form.course_preference === opt ? '#1D5D9B' : 'var(--border-subtle, #d1d5db)'}`,
                      background: form.course_preference === opt ? 'rgba(29,93,155,0.06)' : 'transparent',
                      cursor: 'pointer', fontSize: 13, fontWeight: form.course_preference === opt ? 600 : 400,
                      color: form.course_preference === opt ? '#1D5D9B' : 'var(--text-secondary, #374151)',
                      transition: 'all 0.2s',
                    }}>
                      <input type="radio" name="course" value={opt} checked={form.course_preference === opt}
                        onChange={() => set('course_preference', opt)} style={{ width: 16, height: 16, accentColor: '#1D5D9B' }} />
                      {opt}
                    </label>
                  ))}
                </div>
                {form.course_preference === 'Other' && <input style={{ ...inputStyle, marginTop: 10, maxWidth: 300 }} placeholder="Specify course..." value={form.course_other} onChange={e => set('course_other', e.target.value)} />}
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Specialization {requiredStar}</label>
                <select style={selectStyle} value={form.specialization} onChange={e => set('specialization', e.target.value)}>
                  <option value="">Select Specialization...</option>
                  {specializationOptions.map(opt => (
                    opt.startsWith('--') ?
                      <optgroup key={opt} label={opt.replace(/--/g, '').trim()} /> :
                      <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {form.specialization === 'Other' && <input style={{ ...inputStyle, marginTop: 10, maxWidth: 300 }} placeholder="Specify specialization..." value={form.specialization_other} onChange={e => set('specialization_other', e.target.value)} />}
              </div>
              <RadioGroup label="Admission Mode" name="admission_mode" options={admissionModes} value={form.admission_mode} onChange={v => set('admission_mode', v)} otherKey="admission_other" />
            </div>
            </>
          )}

          {/* Step 2: Documents & Declaration */}
          {step === 2 && (
            <div style={cardStyle}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary, #111)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16 }}>📄</span>
                Documents & Declaration
              </h2>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>📎 Document Uploads</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 28 }}>
                <FileUpload label="Passport-size Photograph" field="photo" />
                <FileUpload label="Scanned Signature" field="signature" />
                <FileUpload label="10th Marksheet" field="tenth_marksheet" />
                <FileUpload label="12th Marksheet (or Result Awaited)" field="twelfth_marksheet" />
                <FileUpload label="Transfer Certificate (if available)" field="transfer_certificate" />
                <FileUpload label="Migration Certificate (if available)" field="migration_certificate" />
                <FileUpload label="Aadhar / Passport / Birth Certificate" field="id_proof" />
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>🏠 Additional Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <RadioGroup label="Hostel Requirement" name="hostel" options={['Yes', 'NO', 'Other']} value={form.hostel_requirement} onChange={v => set('hostel_requirement', v)} otherKey="hostel_other" />
                <div><label style={labelStyle}>Reference by (Optional)</label><input style={inputStyle} value={form.reference_by} onChange={e => set('reference_by', e.target.value)} placeholder="Campus Advisor / Agency Name" /></div>
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary, #374151)', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border-subtle, #e5e7eb)' }}>✍️ Declarations</h3>
              <label style={{
                display: 'flex', alignItems: 'flex-start', gap: 12, padding: '16px 20px', borderRadius: 14,
                border: `2px solid ${form.declaration_agreed ? '#10b981' : 'var(--border-subtle, #d1d5db)'}`,
                background: form.declaration_agreed ? 'rgba(16,185,129,0.04)' : 'transparent',
                cursor: 'pointer', marginBottom: 20, transition: 'all 0.2s',
              }}>
                <input type="checkbox" checked={form.declaration_agreed} onChange={e => set('declaration_agreed', e.target.checked)}
                  style={{ width: 20, height: 20, accentColor: '#10b981', marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary, #111)' }}>
                    I declare that all information provided is true and correct. {requiredStar}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted, #9ca3af)', marginTop: 4 }}>
                    I agree to the terms and conditions of Way2Vidyalaya.
                  </div>
                </div>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                <div><label style={labelStyle}>Student Signature (Type Full Name) {requiredStar}</label><input style={inputStyle} value={form.student_signature} onChange={e => set('student_signature', e.target.value)} placeholder="Type your full name as signature" /></div>
                <div><label style={labelStyle}>Parent / Guardian Signature (Type Full Name)</label><input style={inputStyle} value={form.parent_signature} onChange={e => set('parent_signature', e.target.value)} placeholder="Type parent/guardian name" /></div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, gap: 12, flexWrap: 'wrap' }}>
            {step > 0 ? (
              <button onClick={prev} style={{
                padding: '14px 32px', borderRadius: 14, border: '1px solid var(--border-subtle, #d1d5db)',
                background: 'var(--bg-card, #fff)', color: 'var(--text-primary, #374151)',
                fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                ← Previous
              </button>
            ) : <div />}

            {step < steps.length - 1 ? (
              <button onClick={next} style={{
                padding: '14px 36px', borderRadius: 14, border: 'none',
                background: 'linear-gradient(135deg, #1D5D9B, #3A7BB6)', color: '#fff',
                fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 8,
                boxShadow: '0 4px 16px rgba(29,93,155,0.3)',
              }}>
                Next Step →
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting} style={{
                padding: '14px 40px', borderRadius: 14, border: 'none',
                background: submitting ? '#9ca3af' : 'linear-gradient(135deg, #10b981, #059669)', color: '#fff',
                fontSize: 15, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8,
                boxShadow: submitting ? 'none' : '0 4px 16px rgba(16,185,129,0.3)',
              }}>
                {paymentStep === 'submitting' ? '📝 Saving Application...' :
                 paymentStep === 'paying' ? '💳 Opening Payment...' :
                 paymentStep === 'confirming' ? '✅ Confirming Payment...' :
                 `💳 Submit & Pay ₹${getApplicationFee()}`}
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 32, background: 'var(--bg-card, #fff)', borderRadius: 10, height: 6, overflow: 'hidden', border: '1px solid var(--border-subtle, #e5e7eb)' }}>
            <div style={{
              height: '100%', width: `${((step + 1) / steps.length) * 100}%`,
              background: 'linear-gradient(90deg, #1D5D9B, #3A7BB6)', borderRadius: 10,
              transition: 'width 0.5s ease',
            }} />
          </div>
          <div style={{ textAlign: 'center', marginTop: 10, fontSize: 12, color: 'var(--text-muted, #9ca3af)', fontWeight: 500 }}>
            Step {step + 1} of {steps.length} — {Math.round(((step + 1) / steps.length) * 100)}% complete
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 640px) {
          .step-label { display: none; }
        }
      `}</style>
    </>
  );
}
