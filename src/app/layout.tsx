import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'quotes~',
  description: 'A collection of quotes, kept since 2022.',
};

// Without this, phones render the page at a ~980px virtual width, the
// mobile breakpoint never matches, and the sidebar sits off-screen.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

// First thing in <body>, so the saved theme and typeface are applied
// before anything paints.
const boot = `(function(){try{
var d=document.documentElement;
var t=localStorage.getItem('q.theme');
var f=localStorage.getItem('q.font');
d.dataset.theme = (t==='soft'||t==='ink'||t==='coffee') ? t : 'ink';
d.style.setProperty('--font','var(--f-'+(f==='script'||f==='type'?f:'plain')+')');
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="ink" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}
