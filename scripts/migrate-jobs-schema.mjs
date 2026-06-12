import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:ob8vxA3pwlHD@ep-rough-sunset-a5xi12ak.us-east-2.aws.neon.tech/ai-interview?sslmode=require');

async function migrateJobDetailsSchema() {
  try {
    console.log('\n📊 Starting JobDetails schema migration...\n');

    // Check and add createdBy
    const checkCreatedBy = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='JobDetails' AND column_name='createdBy'
      ) as exists
    `);

    if (checkCreatedBy[0].exists) {
      console.log('✅ createdBy field already exists');
    } else {
      console.log('⏳ Adding createdBy field...');
      await sql(`ALTER TABLE "JobDetails" ADD COLUMN "createdBy" varchar(255) NOT NULL DEFAULT 'legacy-job'`);
      console.log('✅ Added createdBy field');
    }

    // Check and add isDeleted
    const checkDeleted = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='JobDetails' AND column_name='isDeleted'
      ) as exists
    `);

    if (checkDeleted[0].exists) {
      console.log('✅ isDeleted field already exists');
    } else {
      console.log('⏳ Adding isDeleted field...');
      await sql(`ALTER TABLE "JobDetails" ADD COLUMN "isDeleted" boolean DEFAULT false`);
      console.log('✅ Added isDeleted field');
    }

    // Check and add updatedAt
    const checkUpdatedAt = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='JobDetails' AND column_name='updatedAt'
      ) as exists
    `);

    if (checkUpdatedAt[0].exists) {
      console.log('✅ updatedAt field already exists');
    } else {
      console.log('⏳ Adding updatedAt field...');
      await sql(`ALTER TABLE "JobDetails" ADD COLUMN "updatedAt" timestamp DEFAULT NOW()`);
      console.log('✅ Added updatedAt field');
    }

    console.log('\n✅ Migration complete!\n');

    // Show schema summary
    const jobDetailsSchema = await sql(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'JobDetails'
      ORDER BY ordinal_position
    `);

    console.log('📋 JobDetails table schema:');
    jobDetailsSchema.forEach(col => {
      const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
      const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
      console.log(`  • ${col.column_name}: ${col.data_type} ${nullable}${defaultVal}`);
    });

  } catch (err) {
    console.log('❌ Migration error:', err.message);
    process.exit(1);
  }
}

migrateJobDetailsSchema();
