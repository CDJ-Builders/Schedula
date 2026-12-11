import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/AppShell';
import { Card } from '../../components/ui/Card';
import styles from './LandingPage.module.css';

const DemoIsland = lazy(async () => {
  const mod = await import('./DemoIsland');
  return { default: mod.DemoIsland };
});

function StaticDemoPlaceholder() {
  return (
    <div>
      <div className={styles.demoHeader}>
        <div>
          <h2 className={styles.demoTitle} id="demo-title">
            Try the interactive mini-schedule
          </h2>
          <p className={styles.demoSubtitle}>
            Add or remove blocks to spot schedule conflicts in real time.
          </p>
        </div>
      </div>
      <div className={styles.dayColumns}>
        <div className={styles.dayCol}>
          <h3 className={styles.dayHeading}>Monday</h3>
          <div className={styles.demoBlock}>Machine Learning (9:00 AM &ndash; 10:30 AM)</div>
        </div>
        <div className={styles.dayCol}>
          <h3 className={styles.dayHeading}>Tuesday</h3>
          <div className={styles.demoBlock}>Database Systems (9:00 AM &ndash; 10:30 AM)</div>
        </div>
        <div className={styles.dayCol}>
          <h3 className={styles.dayHeading}>Wednesday</h3>
          <div className={styles.demoBlock}>Software Engineering (10:00 AM &ndash; 11:30 AM)</div>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return (
    <PublicLayout>
      <div className={styles.landingGrid}>
        <section aria-labelledby="landing-title">
          <h1 className={styles.title} id="landing-title">
            Build your daily blocks
          </h1>
          <p className={styles.lede}>
            Add your classes and meetings, see clashes the moment they happen, and share the plan
            with your team.
          </p>
          <div className={styles.actions}>
            <Link to="/signup" className={styles.ctaLink}>
              Create Account
            </Link>
            <Link to="/login" className={[styles.ctaLink, styles.ctaPrimary].filter(Boolean).join(' ')}>
              Log In
            </Link>
          </div>
        </section>

        <section aria-labelledby="demo-title">
          <Card surface="raised">
            {hydrated ? (
              <Suspense fallback={<StaticDemoPlaceholder />}>
                <DemoIsland />
              </Suspense>
            ) : (
              <StaticDemoPlaceholder />
            )}
          </Card>
        </section>
      </div>
    </PublicLayout>
  );
}
