import { neon } from '@neondatabase/serverless'
import * as dotenv from 'dotenv'
import * as fs from 'fs'
import * as path from 'path'

dotenv.config({ path: '.env.local' })
dotenv.config()

async function migrate() {
  const sql = neon(process.env.DATABASE_URL!)

  const migrationFile = path.join(__dirname, '..', 'drizzle', '0000_quiet_sue_storm.sql')
  const migrationSql = fs.readFileSync(migrationFile, 'utf-8')

  // Split by statement-breakpoint and execute each
  const statements = migrationSql
    .split('--> statement-breakpoint')
    .map((s) => s.trim())
    .filter(Boolean)

  console.log(`Running ${statements.length} migration statements...`)

  for (const statement of statements) {
    try {
      await sql(statement)
      console.log('  ✓', statement.substring(0, 60) + '...')
    } catch (err: unknown) {
      const error = err as { message?: string }
      // Ignore "already exists" errors
      if (error.message?.includes('already exists')) {
        console.log('  ⊘ Already exists:', statement.substring(0, 60) + '...')
      } else {
        throw err
      }
    }
  }

  console.log('Migration complete!')
}

migrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
