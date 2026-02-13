import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Metro Architect Online',
  description: 'Railway operation management competitive game',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, padding: 0, background: '#0a0e17', color: '#e6edf3' }}>
        {children}
      </body>
    </html>
  );
}
