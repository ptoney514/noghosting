import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import EmailProvider from 'next-auth/providers/email'
import { query } from '@/lib/db/client'

const handler = NextAuth({
  providers: [
    // Google OAuth (optional)
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    // Email Magic Link (optional)
    ...(process.env.EMAIL_SERVER && process.env.EMAIL_FROM
      ? [
          EmailProvider({
            server: process.env.EMAIL_SERVER,
            from: process.env.EMAIL_FROM,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false

      try {
        // Check if user exists
        const existingUsers = await query(
          'SELECT id FROM users WHERE email = $1',
          [user.email]
        )

        if (existingUsers.length === 0) {
          // Create new user
          await query(
            'INSERT INTO users (email, name) VALUES ($1, $2)',
            [user.email, user.name]
          )
        }

        return true
      } catch (error) {
        console.error('Error in signIn callback:', error)
        // Allow sign in even if DB fails - graceful degradation
        return true
      }
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        try {
          const users = await query<{ id: string; org_name: string }>(
            'SELECT id, org_name FROM users WHERE email = $1',
            [session.user.email]
          )

          if (users.length > 0) {
            session.user.id = users[0].id
            session.user.orgName = users[0].org_name
          }
        } catch (error) {
          console.error('Error in session callback:', error)
        }
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
})

export { handler as GET, handler as POST }
