const router = require('express').Router();
const { University, Course, PredictorLead } = require('../models');
const { Op } = require('sequelize');

// ===== OTP STORE (In-memory for demo, use Redis in production) =====
const otpStore = new Map();

// Generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ===== SEND OTP =====
router.post('/send-otp', async (req, res) => {
  try {
    const { mobile_number } = req.body;
    if (!mobile_number || mobile_number.length < 10) {
      return res.status(400).json({ success: false, message: 'Valid mobile number is required.' });
    }

    const otp = generateOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 min expiry
    otpStore.set(mobile_number, { otp, expiresAt });

    // In production, send OTP via SMS provider (MSG91, Twilio, etc.)
    console.log(`📲 OTP for ${mobile_number}: ${otp}`);

    res.json({ 
      success: true, 
      message: 'OTP sent successfully!',
      // DEMO ONLY: Remove in production
      demo_otp: otp 
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP.' });
  }
});

// ===== VERIFY OTP =====
router.post('/verify-otp', async (req, res) => {
  try {
    const { mobile_number, otp } = req.body;
    if (!mobile_number || !otp) {
      return res.status(400).json({ success: false, message: 'Mobile number and OTP are required.' });
    }

    const stored = otpStore.get(mobile_number);
    if (!stored) {
      return res.status(400).json({ success: false, message: 'OTP expired or not found. Please request again.' });
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(mobile_number);
      return res.status(400).json({ success: false, message: 'OTP expired. Please request a new one.' });
    }

    if (stored.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    otpStore.delete(mobile_number);
    res.json({ success: true, message: 'OTP verified successfully!', verified: true });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
});

// ===== AI PREDICT =====
router.post('/predict', async (req, res) => {
  try {
    const {
      full_name, mobile_number, email, state, city,
      tenth_percentage, twelfth_percentage,
      entrance_exam, other_entrance_exam, entrance_rank, entrance_score,
      preferred_course, budget_min, budget_max,
      preferred_location, college_type
    } = req.body;

    if (!full_name || !mobile_number) {
      return res.status(400).json({ success: false, message: 'Name and mobile are required.' });
    }

    // ===== FETCH ALL ACTIVE UNIVERSITIES WITH COURSES =====
    const whereUni = { is_active: true };
    if (college_type && college_type !== 'any') {
      whereUni.type = college_type;
    }
    if (preferred_location) {
      whereUni[Op.or] = [
        { state: { [Op.like]: `%${preferred_location}%` } },
        { city: { [Op.like]: `%${preferred_location}%` } },
        { country: { [Op.like]: `%${preferred_location}%` } },
      ];
    }

    const universities = await University.findAll({
      where: whereUni,
      include: [{
        model: Course,
        as: 'courses',
        attributes: ['id', 'name', 'level', 'duration', 'tuition_fee', 'tuition_fee_currency', 'department'],
        ...(preferred_course ? {
          where: {
            [Op.or]: [
              { name: { [Op.like]: `%${preferred_course}%` } },
              { department: { [Op.like]: `%${preferred_course}%` } },
              { level: { [Op.like]: `%${preferred_course}%` } },
            ]
          },
          required: false
        } : {})
      }],
      attributes: ['id', 'name', 'city', 'state', 'country', 'type', 'logo', 'ranking',
        'tuition_fee_min', 'tuition_fee_max', 'tuition_fee_currency', 'application_fee',
        'acceptance_rate', 'scholarships_available', 'commission_amount'],
    });

    // ===== SCORING ENGINE =====
    const studentAcademicScore = Math.max(
      parseFloat(tenth_percentage || 0),
      parseFloat(twelfth_percentage || 0)
    );
    const budgetMaxVal = parseFloat(budget_max || 10000000);
    const budgetMinVal = parseFloat(budget_min || 0);
    const rankVal = parseInt(entrance_rank || 0);
    const scoreVal = parseFloat(entrance_score || 0);

    const scoredResults = universities.map(uni => {
      const u = uni.toJSON();
      let totalScore = 0;
      let maxScore = 100;
      let factors = [];

      // 1. ACADEMIC MATCH (30 points)
      const academicWeight = 30;
      if (studentAcademicScore > 0) {
        const acceptRate = u.acceptance_rate || 50;
        if (studentAcademicScore >= 90) {
          totalScore += academicWeight;
          factors.push({ factor: 'Academic', score: academicWeight, detail: 'Excellent academic profile' });
        } else if (studentAcademicScore >= 75) {
          const pts = Math.round(academicWeight * 0.8);
          totalScore += pts;
          factors.push({ factor: 'Academic', score: pts, detail: 'Good academic profile' });
        } else if (studentAcademicScore >= 60) {
          const pts = Math.round(academicWeight * 0.6);
          totalScore += pts;
          factors.push({ factor: 'Academic', score: pts, detail: 'Average academic profile' });
        } else {
          const pts = Math.round(academicWeight * 0.3);
          totalScore += pts;
          factors.push({ factor: 'Academic', score: pts, detail: 'Below average - limited options' });
        }
      }

      // 2. BUDGET COMPATIBILITY (25 points)
      const budgetWeight = 25;
      const uniFeeMin = parseFloat(u.tuition_fee_min || 0);
      const uniFeeMax = parseFloat(u.tuition_fee_max || uniFeeMin);
      if (budgetMaxVal >= uniFeeMin) {
        if (budgetMaxVal >= uniFeeMax) {
          totalScore += budgetWeight;
          factors.push({ factor: 'Budget', score: budgetWeight, detail: 'Within your budget' });
        } else {
          const ratio = (budgetMaxVal - uniFeeMin) / (uniFeeMax - uniFeeMin || 1);
          const pts = Math.round(budgetWeight * (0.5 + ratio * 0.5));
          totalScore += pts;
          factors.push({ factor: 'Budget', score: pts, detail: 'Partially within budget' });
        }
      } else {
        factors.push({ factor: 'Budget', score: 0, detail: 'Above your budget' });
      }

      // 3. LOCATION MATCH (20 points)
      const locationWeight = 20;
      if (preferred_location) {
        const loc = preferred_location.toLowerCase();
        if ((u.city || '').toLowerCase().includes(loc) || (u.state || '').toLowerCase().includes(loc)) {
          totalScore += locationWeight;
          factors.push({ factor: 'Location', score: locationWeight, detail: 'Preferred location match' });
        } else if ((u.country || '').toLowerCase().includes(loc)) {
          totalScore += Math.round(locationWeight * 0.7);
          factors.push({ factor: 'Location', score: Math.round(locationWeight * 0.7), detail: 'Same country' });
        }
      } else {
        totalScore += Math.round(locationWeight * 0.5);
        factors.push({ factor: 'Location', score: Math.round(locationWeight * 0.5), detail: 'No preference' });
      }

      // 4. COURSE AVAILABILITY (15 points)
      const courseWeight = 15;
      if (u.courses && u.courses.length > 0) {
        totalScore += courseWeight;
        factors.push({ factor: 'Course', score: courseWeight, detail: `${u.courses.length} matching course(s)` });
      } else if (!preferred_course) {
        totalScore += Math.round(courseWeight * 0.5);
        factors.push({ factor: 'Course', score: Math.round(courseWeight * 0.5), detail: 'Multiple courses available' });
      } else {
        factors.push({ factor: 'Course', score: 0, detail: 'Course not found at this university' });
      }

      // 5. RANKING BONUS (10 points)
      const rankWeight = 10;
      if (u.ranking && u.ranking > 0) {
        if (u.ranking <= 50) {
          totalScore += rankWeight;
          factors.push({ factor: 'Ranking', score: rankWeight, detail: `Top 50 ranked (#${u.ranking})` });
        } else if (u.ranking <= 200) {
          totalScore += Math.round(rankWeight * 0.7);
          factors.push({ factor: 'Ranking', score: Math.round(rankWeight * 0.7), detail: `Ranked #${u.ranking}` });
        } else {
          totalScore += Math.round(rankWeight * 0.4);
          factors.push({ factor: 'Ranking', score: Math.round(rankWeight * 0.4), detail: `Ranked #${u.ranking}` });
        }
      }

      // Determine admission chance
      const percentage = Math.round((totalScore / maxScore) * 100);
      let admissionChance = 'Low';
      let chanceColor = '#ef4444';
      if (percentage >= 70) { admissionChance = 'High'; chanceColor = '#10b981'; }
      else if (percentage >= 45) { admissionChance = 'Medium'; chanceColor = '#f59e0b'; }

      return {
        university_id: u.id,
        name: u.name,
        city: u.city,
        state: u.state,
        country: u.country,
        type: u.type,
        logo: u.logo,
        ranking: u.ranking,
        fee_min: uniFeeMin,
        fee_max: uniFeeMax,
        fee_currency: u.tuition_fee_currency || 'INR',
        application_fee: u.application_fee,
        acceptance_rate: u.acceptance_rate,
        scholarships: u.scholarships_available,
        courses: u.courses || [],
        matchScore: totalScore,
        matchPercentage: percentage,
        admissionChance,
        chanceColor,
        factors,
      };
    });

    // Sort by score descending, take top 10
    scoredResults.sort((a, b) => b.matchScore - a.matchScore);
    const topResults = scoredResults.slice(0, 10);

    // ===== SAVE LEAD =====
    const lead = await PredictorLead.create({
      full_name, mobile_number, email, state, city,
      tenth_percentage: parseFloat(tenth_percentage || 0),
      twelfth_percentage: parseFloat(twelfth_percentage || 0),
      entrance_exam, other_entrance_exam, entrance_rank: rankVal, entrance_score: scoreVal,
      preferred_course, budget_min: budgetMinVal, budget_max: budgetMaxVal,
      preferred_location, college_type: college_type || 'any',
      is_verified: true,
      results: topResults,
      prediction_count: topResults.length,
      ip_address: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
      device_info: req.headers['user-agent'],
    });

    res.json({
      success: true,
      data: {
        lead_id: lead.id,
        total_matched: scoredResults.length,
        results: topResults,
        student: { full_name, preferred_course, budget_max: budgetMaxVal },
      },
      message: `Found ${topResults.length} matching universities for you!`
    });
  } catch (error) {
    console.error('Predict error:', error);
    res.status(500).json({ success: false, message: 'Prediction failed. Please try again.' });
  }
});

// ===== GET PREDICTOR LEADS (Admin) =====
router.get('/leads', async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (status) where.status = status;

    const { count, rows } = await PredictorLead.findAndCountAll({
      where, limit: parseInt(limit), offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['otp_code', 'otp_expires_at'] }
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), pages: Math.ceil(count / limit) }
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
