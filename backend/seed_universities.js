/**
 * Enhanced Seed Script — Comprehensive University Data
 * Merges data from 3 part files: 52 universities total (49 Indian + 3 International)
 * 
 * Usage: node seed_universities.js
 * Idempotent: uses findOrCreate + update to avoid duplicates
 */

const { connectDB } = require('./src/config/database');
const University = require('./src/models/University');
const Course = require('./src/models/Course');
require('./src/models'); // Register associations

// Helper: safely add a column if it doesn't already exist (SQLite compatible)
async function safeAddColumn(queryInterface, table, column, type) {
  try {
    await queryInterface.addColumn(table, column, type);
    console.log(`  + Added column: ${table}.${column}`);
  } catch (e) {
    if (e.message && e.message.includes('duplicate column')) {
      // Column already exists, skip
    } else if (e.original && e.original.message && e.original.message.includes('duplicate column')) {
      // Column already exists, skip
    } else {
      // For SQLite, "duplicate column name" is the error
      // Just ignore all errors here since we're just ensuring columns exist
    }
  }
}

// Load all university data from parts
const universities = [
  ...require('./seed_uni_data_part1'),
  ...require('./seed_uni_data_part2'),
  ...require('./seed_uni_data_part3'),
  ...require('./seed_uni_data_part4'),
  ...require('./seed_uni_data_part5'),
];

async function seedUniversities() {
  try {
    await connectDB();
    const { sequelize } = require('./src/config/database');
    const qi = sequelize.getQueryInterface();
    const { DataTypes } = require('sequelize');

    // Ensure new columns exist (SQLite-safe)
    await safeAddColumn(qi, 'universities', 'highlights', { type: DataTypes.JSON, defaultValue: [] });
    await safeAddColumn(qi, 'universities', 'scholarships_data', { type: DataTypes.JSON, defaultValue: [] });
    await safeAddColumn(qi, 'universities', 'documents_data', { type: DataTypes.JSON, defaultValue: [] });
    await safeAddColumn(qi, 'universities', 'fees_data', { type: DataTypes.JSON, defaultValue: {} });
    await safeAddColumn(qi, 'universities', 'highest_package', { type: DataTypes.STRING(100) });
    await safeAddColumn(qi, 'universities', 'average_package', { type: DataTypes.STRING(100) });
    await safeAddColumn(qi, 'universities', 'placement_highlight', { type: DataTypes.TEXT });
    await safeAddColumn(qi, 'universities', 'total_students', { type: DataTypes.INTEGER });

    await sequelize.sync({ force: false });
    console.log(`🌱 Starting university seed with ${universities.length} universities...\n`);

    let created = 0, existed = 0, coursesCreated = 0, coursesExisted = 0;

    for (const uniData of universities) {
      const { courses, ...universityFields } = uniData;
      
      const [university, wasCreated] = await University.findOrCreate({
        where: { slug: universityFields.slug },
        defaults: universityFields
      });

      if (wasCreated) {
        created++;
        console.log(`  ✅ Created: ${university.name}`);
      } else {
        await university.update(universityFields);
        existed++;
        console.log(`  🔄 Updated: ${university.name}`);
      }

      // Seed courses
      if (courses && courses.length > 0) {
        for (const c of courses) {
          const courseSlug = `${universityFields.slug}-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          const [, courseCreated] = await Course.findOrCreate({
            where: { university_id: university.id, name: c.name },
            defaults: {
              university_id: university.id,
              name: c.name,
              slug: courseSlug,
              level: c.level,
              duration: c.duration,
              duration_years: c.level === 'bachelors' ? (c.duration.includes('5') ? 5 : c.duration.includes('3') ? 3 : 4) : 2,
              tuition_fee: c.tuition_fee,
              tuition_fee_currency: universityFields.tuition_fee_currency || 'INR',
              fee_per: 'year',
              department: c.department || null,
              mode: c.mode || 'full_time',
              intake_months: c.intake_months || universityFields.intake_months || ['July'],
              description: `${c.name} program at ${universityFields.name}`,
              is_active: true,
            }
          });
          if (courseCreated) coursesCreated++; else coursesExisted++;
        }
      }
    }

    console.log(`\n📊 Seed Summary:`);
    console.log(`   Universities created: ${created}`);
    console.log(`   Universities updated: ${existed}`);
    console.log(`   Courses created: ${coursesCreated}`);
    console.log(`   Courses already existed: ${coursesExisted}`);
    console.log(`   Total universities in data: ${universities.length}`);
    console.log('\n✅ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

seedUniversities();
