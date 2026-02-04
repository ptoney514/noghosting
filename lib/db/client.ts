import { neon } from '@neondatabase/serverless'

// Create a SQL query executor
export function getDb() {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  return neon(connectionString)
}

// Helper for parameterized queries
export async function query<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const db = getDb()
  const result = await db(sql, params)
  return result as T[]
}

// Hash email for privacy
export function hashEmail(email: string): string {
  // In browser/edge, use Web Crypto API
  // This is a simple implementation - in production use proper hashing
  const encoder = new TextEncoder()
  const data = encoder.encode(email.toLowerCase().trim())

  // Simple hash for development - replace with crypto.subtle.digest in production
  let hash = 0
  for (let i = 0; i < data.length; i++) {
    const char = data[i]
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(16, '0')
}
