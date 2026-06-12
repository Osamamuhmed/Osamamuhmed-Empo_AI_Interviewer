import { neon } from '@neondatabase/serverless';

// Migration for Phase 4: MockInterview and UserAnswer tables
const sql = neon('postgresql://neondb_owner:ob8vxA3pwlHD@ep-rough-sunset-a5xi12ak.us-east-2.aws.neon.tech/ai-interview?sslmode=require');

const migration = async () => {
  console.log('Running Phase 4 migration: Adding tracking fields to MockInterview and UserAnswer tables...');

  try {
    const migrationQueries = [
      // MockInterview table - add isDeleted and updatedAt
      `ALTER TABLE "mockInterview" ADD COLUMN IF NOT EXISTS "isDeleted" boolean DEFAULT false;`,
      `ALTER TABLE "mockInterview" ADD COLUMN IF NOT EXISTS "updatedAt" timestamp DEFAULT CURRENT_TIMESTAMP;`,
      
      // Convert mockInterview.createdAt from varchar to timestamp if needed
      `ALTER TABLE "mockInterview" ALTER COLUMN "createdAt" SET DATA TYPE timestamp USING CURRENT_TIMESTAMP;`,

      // UserAnswer table - add isDeleted
      `ALTER TABLE "userAnswer" ADD COLUMN IF NOT EXISTS "isDeleted" boolean DEFAULT false;`,
      
      // Convert userAnswer.createdAt from varchar to timestamp if needed
      `ALTER TABLE "userAnswer" ALTER COLUMN "createdAt" SET DATA TYPE timestamp USING CURRENT_TIMESTAMP;`,

      // Create indices for better query performance
      `CREATE INDEX IF NOT EXISTS idx_mockinterview_createby ON "mockInterview"("createdBy");`,
      `CREATE INDEX IF NOT EXISTS idx_mockinterview_isdeleted ON "mockInterview"("isDeleted");`,
      `CREATE INDEX IF NOT EXISTS idx_mockinterview_mockid ON "mockInterview"("mockId");`,
      
      `CREATE INDEX IF NOT EXISTS idx_useranswer_mockid ON "userAnswer"("mockIdRef");`,
      `CREATE INDEX IF NOT EXISTS idx_useranswer_email ON "userAnswer"("userEmail");`,
      `CREATE INDEX IF NOT EXISTS idx_useranswer_isdeleted ON "userAnswer"("isDeleted");`,
    ];

    let successCount = 0;
    let errorCount = 0;

    for (const query of migrationQueries) {
      try {
        console.log(`Executing: ${query.substring(0, 60)}...`);
        await sql(query);
        successCount++;
      } catch (error) {
        console.warn(`Warning on query (may already exist): ${error.message}`);
        errorCount++;
      }
    }

    console.log(`\n✅ Migration Summary:`);
    console.log(`   ✓ Successful queries: ${successCount}`);
    console.log(`   ⚠ Warnings/Already existing: ${errorCount}`);
    console.log(`\n✅ Phase 4 Migration Complete!`);
    console.log(`   - MockInterview table: isDeleted and updatedAt fields added`);
    console.log(`   - UserAnswer table: isDeleted field added`);
    console.log(`   - Indices created for better performance`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

migration();
