import './globals.css';
import Shell from './shell.js';
export const metadata = { title: 'CampusGuard' };
export default function Layout({ children }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
