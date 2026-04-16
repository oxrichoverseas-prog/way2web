/**
 * Final Seed Script — Seeds ALL 132 universities from complete_universities.json
 * Uses locally downloaded logos
 * 
 * Usage: node seed_all.js
 */

const fs = require('fs');
const path = require('path');
const { connectDB } = require('./src/config/database');
const University = require('./src/models/University');
const Course = require('./src/models/Course');
require('./src/models');

async function seedAll() {
  try {
    await connectDB();
    const { sequelize } = require('./src/config/database');
    await sequelize.sync({ alter: true });

    const dataPath = path.join(__dirname, 'complete_universities.json');
    const universities = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    console.log(`🌱 Seeding ${universities.length} universities...\n`);

    let created = 0, updated = 0, skipped = 0;

    for (const u of universities) {
      const slug = u.id;
      const typeRaw = (u.universityType || 'Private').toLowerCase();
      const type = typeRaw.includes('deemed') ? 'deemed' : 'private';

      const fields = {
        name: u.name,
        country: 'India',
        city: u.location || '',
        state: u.state || '',
        naac_rating: u.naacRating || null,
        description: u.overview || '',
        overview: u.overview || '',
        logo: u.localLogo || null,
        website: u.website || '',
        type,
        facilities: u.facilities || '',
        highest_package: u.highestPackage || '',
        average_package: u.averagePackage || '',
        placement_highlight: u.placementHighlight || '',
        is_featured: ['srm-ist-kattankulathur', 'vit-vellore', 'amrita-coimbatore', 'bits-pilani',
          'manipal-university-manipal', 'lpu-phagwara', 'christ-university-bengaluru',
          'jain-university-bengaluru', 'pes-university-bengaluru', 'shiv-nadar-university-chennai',
          'sathyabama-university-chennai', 'vel-tech-university-chennai'].includes(slug),
        is_active: true,
        application_fee_currency: 'INR',
        tuition_fee_currency: 'INR',
        accommodation_available: true,
        scholarships_available: true,
      };

      const [uni, wasCreated] = await University.findOrCreate({
        where: { slug },
        defaults: { ...fields, slug }
      });

      if (!wasCreated) {
        await uni.update(fields);
        updated++;
      } else {
        created++;
      }

      // Add B.Tech courses
      const courseNames = ['Computer Science', 'Electronics', 'Mechanical Engineering', 'Civil Engineering'];
      for (const courseName of courseNames) {
        const courseSlug = `${slug}-${courseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        await Course.findOrCreate({
          where: { slug: courseSlug },
          defaults: {
            university_id: uni.id,
            name: `B.Tech in ${courseName}`,
            slug: courseSlug,
            level: 'bachelors',
            duration: '4 years',
            tuition_fee: 0,
            tuition_fee_currency: 'INR',
            is_active: true
          }
        });
      }

      const icon = wasCreated ? '✅' : '🔄';
      process.stdout.write(`${icon} `);
    }

    console.log(`\n\n==========================================`);
    console.log(`✅ Created: ${created}`);
    console.log(`🔄 Updated: ${updated}`);
    console.log(`📊 Total: ${universities.length}`);
    console.log(`==========================================`);

  } catch (error) {
    console.error('❌ Error:', error);
  }
  process.exit(0);
}

seedAll();
