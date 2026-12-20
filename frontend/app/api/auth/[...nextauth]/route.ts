import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import jwt from 'jsonwebtoken';

const SECRET =
  process.env.NEXTAUTH_SECRET || 'super-secret-random-string-change-me-12345';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please enter both email and password');
        }

        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: credentials.email,
            password: credentials.password,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          const message = Array.isArray(data?.message)
            ? data.message[0]
            : data?.message || 'Invalid email or password';
          throw new Error(message);
        }

        return {
          id: data.email, // Keep email as consistent userId across logins
          name: data.name,
          email: data.email,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.email || user.id;
      }

      token.accessToken = jwt.sign(
        {
          id: token.id || token.email,
          sub: token.id || token.email,
          email: token.email,
          name: token.name,
        },
        SECRET,
        { expiresIn: '7d' },
      );

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as { id?: string }).id = token.id as string;
      }
      (session as { accessToken?: string }).accessToken =
        token.accessToken as string;
      return session;
    },
  },
  secret: SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
