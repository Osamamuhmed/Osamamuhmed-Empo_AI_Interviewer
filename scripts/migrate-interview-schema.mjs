#!/usr/bin/env node

/**
 * Migration script: Add tracking fields to call interview tables
 * Adds: isDeleted, updatedAt, createdAt fields
 */

import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:ob8vxA3pwlHD@ep-rough-sunset-a5xi12ak.us-east-2.aws.neon.tech/ai-interview?sslmode=require');

async function migrateInterviewSchema() {
  try {
    console.log('\n📊 Starting Call Interview schema migration...\n');

    // ===== CallInterview Table =====
    console.log('🔄 Updating CallInterview table...\n');

    // Check and add isDeleted to CallInterview
    const checkInterviewDeleted = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='CallInterview' AND column_name='isDeleted'
      ) as exists
    `);

    if (checkInterviewDeleted[0].exists) {
      console.log('✅ isDeleted field already exists in CallInterview');
    } else {
      console.log('⏳ Adding isDeleted field to CallInterview...');
      await sql(`ALTER TABLE "CallInterview" ADD COLUMN "isDeleted" boolean DEFAULT false`);
      console.log('✅ Added isDeleted field');
    }

    // Check and add updatedAt to CallInterview
    const checkInterviewUpdatedAt = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='CallInterview' AND column_name='updatedAt'
      ) as exists
    `);

    if (checkInterviewUpdatedAt[0].exists) {
      console.log('✅ updatedAt field already exists in CallInterview');
    } else {
      console.log('⏳ Adding updatedAt field to CallInterview...');
      await sql(`ALTER TABLE "CallInterview" ADD COLUMN "updatedAt" timestamp DEFAULT CURRENT_TIMESTAMP`);
      console.log('✅ Added updatedAt field');
    }

    // ===== CallInterviewFeedback Table =====
    console.log('\n🔄 Updating CallInterviewFeedback table...\n');

    // Check and add isDeleted to CallInterviewFeedback
    const checkFeedbackDeleted = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='CallInterviewFeedback' AND column_name='isDeleted'
      ) as exists
    `);

    if (checkFeedbackDeleted[0].exists) {
      console.log('✅ isDeleted field already exists in CallInterviewFeedback');
    } else {
      console.log('⏳ Adding isDeleted field to CallInterviewFeedback...');
      await sql(`ALTER TABLE "CallInterviewFeedback" ADD COLUMN "isDeleted" boolean DEFAULT false`);
      console.log('✅ Added isDeleted field');
    }

    // Check and add createdAt to CallInterviewFeedback
    const checkFeedbackCreatedAt = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='CallInterviewFeedback' AND column_name='createdAt'
      ) as exists
    `);

    if (checkFeedbackCreatedAt[0].exists) {
      console.log('✅ createdAt field already exists in CallInterviewFeedback');
    } else {
      console.log('⏳ Adding createdAt field to CallInterviewFeedback...');
      await sql(`ALTER TABLE "CallInterviewFeedback" ADD COLUMN "createdAt" timestamp DEFAULT CURRENT_TIMESTAMP`);
      console.log('✅ Added createdAt field');
    }

    // Check and add updatedAt to CallInterviewFeedback
    const checkFeedbackUpdatedAt = await sql(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name='CallInterviewFeedback' AND column_name='updatedAt'
      ) as exists
    `);

    if (checkFeedbackUpdatedAt[0].exists) {
      console.log('✅ updatedAt field already exists in CallInterviewFeedback');
    } else {
      console.log('⏳ Adding updatedAt field to CallInterviewFeedback...');
      await sql(`ALTER TABLE "CallInterviewFeedback" ADD COLUMN "updatedAt" timestamp DEFAULT CURRENT_TIMESTAMP`);
      console.log('✅ Added updatedAt field');
    }

    console.log('\n✅ Interview table migration completed successfully!\n');
    console.log('📊 Summary:');
    console.log('   ✓ CallInterview: added isDeleted, updatedAt');
    console.log('   ✓ CallInterviewFeedback: added isDeleted, createdAt, updatedAt\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

migrateInterviewSchema();
