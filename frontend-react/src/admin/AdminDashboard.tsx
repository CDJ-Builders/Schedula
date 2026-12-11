import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { Toast } from '../components/ui/Toast';
import styles from './Admin.module.css';
import { adminApi, refreshAdminToken } from './api/adminClient';

export const ADMIN_BUNDLE_MARKER = '__SCHEDULA_ADMIN_ONLY_BUNDLE__';

type AdminView = 'overview' | 'audit' | 'errors' | 'maintenance';
type StepUpAction = 'prune' | 'clear-sessions' | null;

const POLL_INTERVAL_MS = 30_000;
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

export function AdminDashboard() {
  const [view, setView] = useState<AdminView>('overview');
  const [accessState, setAccessState] = useState<'checking' | 'granted' | 'denied'>('checking');
  const [accessError, setAccessError] = useState<string | null>(null);
  const [meta, setMeta] = useState<Record<string, unknown>>({});
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({});
  const [auditRows, setAuditRows] = useState<Array<Record<string, unknown>>>([]);
  const [errorRows, setErrorRows] = useState<Array<Record<string, unknown>>>([]);
  const [page, setPage] = useState(1);

  const [stepUpAction, setStepUpAction] = useState<StepUpAction>(null);
  const [stepUpPassword, setStepUpPassword] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadCurrentData = useCallback(async () => {
    const [metaRes, dashRes] = await Promise.all([adminApi.getMeta(), adminApi.getDashboard()]);
    setMeta(metaRes);
    setDashboard(dashRes);
    if (view === 'audit') {
      const auditRes = await adminApi.getAudit(page, 25);
      setAuditRows(auditRes.items ?? auditRes.rows ?? []);
    } else if (view === 'errors') {
      const errRes = await adminApi.getErrors(page, 25);
      setErrorRows(errRes.items ?? errRes.rows ?? []);
    }
  }, [view, page]);

  useEffect(() => {
    const controller = new AbortController();
    const isAborted = () => controller.signal.aborted;
    void (async () => {
      try {
        await refreshAdminToken();
        await loadCurrentData();
        if (isAborted()) return;
        setAccessState('granted');
      } catch (err) {
        if (isAborted()) return;
        setAccessState('denied');
        setAccessError(err instanceof Error ? err.message : 'Admin access denied.');
      }
    })();
    return () => {
      controller.abort();
    };
  }, [loadCurrentData]);

  // 30-second polling paused when tab is hidden
  useEffect(() => {
    if (accessState !== 'granted') return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        void loadCurrentData().catch(() => undefined);
      }
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [accessState, loadCurrentData]);

  // Idle session timeout
  useEffect(() => {
    if (accessState !== 'granted') return;
    let lastActivity = Date.now();
    const bump = () => {
      lastActivity = Date.now();
    };
    window.addEventListener('pointerdown', bump, { passive: true });
    window.addEventListener('keydown', bump, { passive: true });
    const checker = window.setInterval(() => {
      if (Date.now() - lastActivity > IDLE_TIMEOUT_MS) {
        void adminApi.logout().then(() => {
          window.location.replace('/login');
        });
      }
    }, 30_000);
    return () => {
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
      window.clearInterval(checker);
    };
  }, [accessState]);

  const handleStepUpSubmit = async () => {
    if (!stepUpAction || !stepUpPassword) return;
    setActionError(null);
    setActionMessage(null);
    try {
      const res =
        stepUpAction === 'prune'
          ? await adminApi.pruneLogs(stepUpPassword)
          : await adminApi.clearExpiredSessions(stepUpPassword);
      setActionMessage(res.message ?? 'Maintenance action completed.');
      setStepUpPassword('');
      setStepUpAction(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Step-up verification failed.');
    }
  };

  const asText = (v: unknown, fallback = '—') =>
    typeof v === 'string' || typeof v === 'number' ? String(v) : fallback;

  return (
    <main className={styles.adminShell} data-admin-marker={ADMIN_BUNDLE_MARKER}>
      <header className={styles.header}>
        <div>
          <h1>Schedula Admin</h1>
          <span className={styles.badge}>{asText(meta.environment, 'admin')}</span>
        </div>
        <Button
          size="sm"
          onClick={() => {
            void adminApi.logout().then(() => {
              window.location.replace('/login');
            });
          }}
        >
          Log Out
        </Button>
      </header>

      {accessState === 'checking' ? (
        <Card>
          <p role="status">Checking your admin access...</p>
        </Card>
      ) : accessState === 'denied' ? (
        <Card>
          <Toast kind="error" message={accessError ?? 'Admin access denied.'} />
        </Card>
      ) : (
        <>
          <nav className={styles.tabs} aria-label="Admin sections">
            {(['overview', 'audit', 'errors', 'maintenance'] as const).map((tab) => (
              <Button
                key={tab}
                size="sm"
                variant={view === tab ? 'primary' : 'default'}
                onClick={() => {
                  setView(tab);
                  setPage(1);
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Button>
            ))}
          </nav>

          {actionMessage ? <Toast kind="success" message={actionMessage} /> : null}
          {actionError ? <Toast kind="error" message={actionError} /> : null}

          {view === 'overview' ? (
            <section className={styles.kpiGrid} aria-label="System overview">
              <Card surface="raised">
                <h2>Health Status</h2>
                <p>{asText((dashboard.health as Record<string, unknown> | undefined)?.status, 'ok')}</p>
              </Card>
              <Card surface="raised">
                <h2>Role</h2>
                <p>{asText(meta.role, 'admin')}</p>
              </Card>
              <Card surface="raised">
                <h2>Version</h2>
                <p>{asText(meta.version, 'unknown')}</p>
              </Card>
            </section>
          ) : null}

          {view === 'audit' ? (
            <Card>
              <h2>Audit Log (Page {String(page)})</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Resource</th>
                      <th>Role</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditRows.map((row, idx) => (
                      <tr key={String(idx)}>
                        <td>{asText(row.action)}</td>
                        <td>{asText(row.resource)}</td>
                        <td>{asText(row.actor_role)}</td>
                        <td>{asText(row.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <Button
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                  }}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setPage((p) => p + 1);
                  }}
                >
                  Next
                </Button>
              </div>
            </Card>
          ) : null}

          {view === 'errors' ? (
            <Card>
              <h2>Error Log (Page {String(page)})</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Path</th>
                      <th>Status</th>
                      <th>Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorRows.map((row, idx) => (
                      <tr key={String(idx)}>
                        <td>{asText(row.path)}</td>
                        <td>{asText(row.status)}</td>
                        <td>{asText(row.message)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : null}

          {view === 'maintenance' ? (
            <Card>
              <h2>Super-Admin Maintenance</h2>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Button
                  variant="danger"
                  onClick={() => {
                    setStepUpAction('prune');
                  }}
                >
                  Prune Retention Logs
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setStepUpAction('clear-sessions');
                  }}
                >
                  Clear Expired Sessions
                </Button>
              </div>
            </Card>
          ) : null}

          <Dialog
            open={stepUpAction !== null}
            onOpenChange={(open) => {
              if (!open) setStepUpAction(null);
            }}
            title="Step-Up Authentication"
            description="Confirm your password to perform this sensitive admin action."
          >
            <form
              style={{ display: 'grid', gap: '12px' }}
              onSubmit={(e) => {
                e.preventDefault();
                void handleStepUpSubmit();
              }}
            >
              <Input
                label="Current Password"
                type="password"
                autoComplete="current-password"
                required
                value={stepUpPassword}
                onValueChange={setStepUpPassword}
              />
              <Button type="submit" variant="danger">
                Confirm Action
              </Button>
            </form>
          </Dialog>
        </>
      )}
    </main>
  );
}
