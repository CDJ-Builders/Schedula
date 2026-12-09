import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { queryKeys } from '../../api/keys';
import { userApi } from '../../api/user.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { TimePicker } from '../../components/ui/TimePicker';
import { Toast } from '../../components/ui/Toast';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';

export function SetupPage() {
  useDocumentTitle('Setup Preferences — Schedula', true);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const prefsQuery = useQuery({
    queryKey: queryKeys.preferences,
    queryFn: ({ signal }) => userApi.getPreferences(signal),
  });

  const [breakDuration, setBreakDuration] = useState('15');
  const [backToBack, setBackToBack] = useState('2');
  const [preferredStart, setPreferredStart] = useState<string | null>('08:00');
  const [preferredEnd, setPreferredEnd] = useState<string | null>('18:00');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const data = prefsQuery.data;
    if (!data) return;
    if (typeof data.break_duration === 'number') setBreakDuration(String(data.break_duration));
    if (typeof data.back_to_back_tolerance === 'number') {
      setBackToBack(String(data.back_to_back_tolerance));
    }
    if (data.preferred_start) setPreferredStart(data.preferred_start);
    if (data.preferred_end) setPreferredEnd(data.preferred_end);
  }, [prefsQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      userApi.updatePreferences({
        break_duration: Number(breakDuration),
        back_to_back_tolerance: Number(backToBack),
        preferred_start: preferredStart,
        preferred_end: preferredEnd,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.preferences });
      setSavedMsg('Preferences saved.');
    },
  });

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Schedule Preferences Setup</h1>
          <p className={styles.pageSubtitle}>
            Configure your break preferences, back-to-back limits, and preferred time window.
          </p>
        </div>
      </div>

      <Card surface="raised" style={{ maxWidth: '580px' }}>
        <div className={styles.formStack}>
          {saveMutation.isError ? (
            <Toast
              kind="error"
              message={
                saveMutation.error instanceof Error
                  ? saveMutation.error.message
                  : 'Unable to save preferences.'
              }
            />
          ) : null}
          {savedMsg ? <Toast kind="success" message={savedMsg} /> : null}

          <Dropdown
            label="Preferred Break Between Classes"
            value={breakDuration}
            onValueChange={setBreakDuration}
            options={[
              { value: '0', label: 'No break required' },
              { value: '15', label: '15 minutes' },
              { value: '30', label: '30 minutes' },
              { value: '60', label: '60 minutes' },
            ]}
          />

          <Dropdown
            label="Back-to-Back Tolerance (max consecutive blocks)"
            value={backToBack}
            onValueChange={setBackToBack}
            options={[
              { value: '1', label: '1 block' },
              { value: '2', label: '2 blocks' },
              { value: '3', label: '3 blocks' },
              { value: '4', label: '4+ blocks' },
            ]}
          />

          <div className={styles.grid2}>
            <TimePicker label="Earliest Start" value={preferredStart} onChange={setPreferredStart} />
            <TimePicker label="Latest End" value={preferredEnd} onChange={setPreferredEnd} />
          </div>

          <div className={styles.rowActions}>
            <Button
              variant="primary"
              disabled={saveMutation.isPending}
              onClick={() => {
                saveMutation.mutate();
              }}
            >
              {saveMutation.isPending ? 'Saving...' : 'Save Preferences'}
            </Button>
            <Button
              variant="success"
              onClick={() => {
                void navigate('/builder');
              }}
            >
              Continue to Builder
            </Button>
          </div>
        </div>
      </Card>
    </AuthenticatedShell>
  );
}
