import type { ReactNode } from 'react';
import { AnimatedBackground } from './AnimatedBackground';
import { Footer } from './Footer';
import styles from './Layout.module.css';
import { Navbar } from './Navbar';

export interface AppShellProps {
  children: ReactNode;
  authenticated?: boolean;
  onLogout?: () => void;
  onSubmitReview?: (content: string) => Promise<void>;
}

export function AppShell({
  children,
  authenticated = false,
  onLogout,
  onSubmitReview,
}: AppShellProps) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        Skip to content
      </a>
      <AnimatedBackground />
      <Navbar authenticated={authenticated} onLogout={onLogout} />
      <main id="main-content" className={styles.main}>
        {children}
      </main>
      <Footer authenticated={authenticated} onSubmitReview={onSubmitReview} />
    </div>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return <AppShell authenticated={false}>{children}</AppShell>;
}

export function AuthenticatedLayout({
  children,
  onLogout,
  onSubmitReview,
}: {
  children: ReactNode;
  onLogout?: () => void;
  onSubmitReview?: (content: string) => Promise<void>;
}) {
  return (
    <AppShell authenticated onLogout={onLogout} onSubmitReview={onSubmitReview}>
      {children}
    </AppShell>
  );
}
