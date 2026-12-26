import Link from 'next/link';
import './globals.css';
export const metadata = { title: 'CampusGuard' };
export default function Layout({ children }) {
  return (
    <html lang="en"><body>
      <header><Link href="/">CampusGuard</Link><nav><Link href="/verify">Verify</Link><Link href="/qualify">Qualify</Link><Link href="/discover">Discover</Link><Link href="/track">Track</Link></nav></header>
      <main>{children}</main>
    </body></html>
  );
}
