import './globals.css';

export const metadata = {
  title: 'PropOps Back-office — Real Estate Admin',
  description: 'Property rental and resale agency admin back-office',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
