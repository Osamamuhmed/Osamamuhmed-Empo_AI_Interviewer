import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:ob8vxA3pwlHD@ep-rough-sunset-a5xi12ak.us-east-2.aws.neon.tech/ai-interview?sslmode=require');

(async () => {
  try {
    const tables = await sql(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('\n📊 Existing tables in database:\n');
    if (tables.length === 0) {
      console.log('  ⚠️  No tables exist - migrations needed\n');
    } else {
      tables.forEach((t, i) => console.log(`  ${i + 1}. ${t.table_name}`));
      console.log(`\n✅ Total: ${tables.length} table(s)\n`);
    }
    
    // Check schema version
    const drizzleMeta = await sql(`
      SELECT name FROM __drizzle_migrations 
      ORDER BY created_at DESC LIMIT 5
    `).catch(() => []);
    
    if (drizzleMeta.length > 0) {
      console.log('📜 Recent migrations:');
      drizzleMeta.forEach(m => console.log(`  - ${m.name}`));
    } else {
      console.log('  ℹ️  No migration history found');
    }
    
  } catch (err) {
    console.log('❌ Error:', err.message);
  }
})();
