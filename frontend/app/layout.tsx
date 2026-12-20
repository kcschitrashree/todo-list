import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import QueryProvider from '@/providers/QueryProvider';
import AuthProvider from '@/providers/AuthProvider';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Dashboard — Todo App',
  description: 'Full-stack Todo App with Next.js 15 & NestJS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#F5F7FB] text-gray-900 antialiased">
        <AuthProvider>
          <QueryProvider>
            <Suspense fallback={null}>
              <AppShell>{children}</AppShell>
            </Suspense>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
