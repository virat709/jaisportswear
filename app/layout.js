import './globals.css';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
  title: 'Jai Sportswear | Gear Up. Play Hard.',
  description:
    'Premium sportswear, footwear and equipment for every athlete. Shop the latest collection at Jai Sportswear.',
  // Without this the browser requests /favicon.ico and gets a 404.
  icons: {
    icon: '/logo/logo.jpg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
