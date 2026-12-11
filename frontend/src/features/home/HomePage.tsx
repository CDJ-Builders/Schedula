import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { queryKeys } from '../../api/keys';
import { schedulesApi } from '../../api/schedules.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';

export function HomePage() {
  useDocumentTitle('Home — Schedula', true);
  const { user } = useAuth();

  const schedulesQuery = useQuery({
    queryKey: queryKeys.schedules('summary'),
    queryFn: ({ signal }) => schedulesApi.list('summary', signal),
  });

  const displayName = user?.name || user?.email || 'Student';
  const schedules = schedulesQuery.data ?? [];

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Welcome back, {displayName}</h1>
          <p className={styles.pageSubtitle}>
            Manage your schedules, plot weekly blocks, and coordinate with teams.
          </p>
        </div>
      </div>

      <section aria-label="Quick tools" className={styles.grid3} style={{ marginBottom: '24px' }}>
        <Card surface="raised">
          <h2>Builder</h2>
          <p className={styles.muted}>
            Add classes manually, use Quick Add NLP, or generate smart recommendations.
          </p>
          <Link to="/builder">Open Builder</Link>
        </Card>
        <Card surface="raised">
          <h2>Plotter</h2>
          <p className={styles.muted}>
            Visualize your week, customize block styles, detect conflicts, and export.
          </p>
          <Link to="/plotter">Open Plotter</Link>
        </Card>
        <Card surface="raised">
          <h2>Teams</h2>
          <p className={styles.muted}>
            Compare group availability, share schedules, and propose meeting times.
          </p>
          <Link to="/teams">Open Teams</Link>
        </Card>
      </section>

      <section aria-labelledby="saved-schedules-heading">
        <Card>
          <h2 id="saved-schedules-heading">Your Saved Schedules</h2>
          {schedulesQuery.isLoading ? (
            <p className={styles.muted}>Loading schedules...</p>
          ) : schedules.length === 0 ? (
            <p className={styles.muted}>
              No saved schedules yet. <Link to="/builder">Create your first schedule</Link>.
            </p>
          ) : (
            <div className={styles.listStack}>
              {schedules.map((sch) => (
                <div key={String(sch.id)} className={styles.blockItem}>
                  <div>
                    <strong>{sch.name}</strong>
                    <div className={styles.muted}>
                      {String(sch.blocks?.length ?? 0)} blocks
                    </div>
                  </div>
                  <div className={styles.rowActions}>
                    <Link to={`/builder?schedule=${encodeURIComponent(String(sch.id))}`}>Edit</Link>
                    <Link to={`/plotter?schedule=${encodeURIComponent(String(sch.id))}`}>Plot</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </AuthenticatedShell>
  );
}
