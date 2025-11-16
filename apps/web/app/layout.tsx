import './globals.css';
import { QueryProvider } from '../providers/QueryProvider';

export const metadata = {
  title: 'Video Editor',
  description: 'Professional video editing in the browser',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  )
}
