import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { queryKeys } from '../../api/keys';
import { teamsApi } from '../../api/teams.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import { storage } from '../../lib/storage';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';

export function TeamSettingsPage() {
  useDocumentTitle('Team Settings — Schedula', true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const teamId = searchParams.get('team') ?? storage.getSettingsTeamId() ?? '';
  const [teamName, setTeamName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const teamQuery = useQuery({
    queryKey: queryKeys.team(teamId),
    queryFn: ({ signal }) => teamsApi.get(teamId, signal),
    enabled: Boolean(teamId),
  });

  useEffect(() => {
    const rawName = teamQuery.data?.name;
    if (typeof rawName === 'string') setTeamName(rawName);
  }, [teamQuery.data]);

  const renameMutation = useMutation({
    mutationFn: () => teamsApi.updateName(teamId, teamName.trim()),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teams });
      await queryClient.invalidateQueries({ queryKey: queryKeys.team(teamId) });
      setStatusMsg('Team name updated.');
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => teamsApi.leave(teamId),
    onSuccess: async () => {
      storage.clearSettingsTeamId();
      await queryClient.invalidateQueries({ queryKey: queryKeys.teams });
      void navigate('/teams', { replace: true });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => teamsApi.remove(teamId),
    onSuccess: async () => {
      storage.clearSettingsTeamId();
      await queryClient.invalidateQueries({ queryKey: queryKeys.teams });
      void navigate('/teams', { replace: true });
    },
  });

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Team Settings</h1>
          <p className={styles.pageSubtitle}>Manage team name, membership, and deletion.</p>
        </div>
        <Link to="/teams">Back to Team View</Link>
      </div>

      {statusMsg ? (
        <div style={{ marginBottom: '16px' }}>
          <Toast kind="success" message={statusMsg} onDismiss={() => { setStatusMsg(null); }} />
        </div>
      ) : null}

      {!teamId ? (
        <Card>
          <p>No team selected. Return to Teams to choose a team.</p>
        </Card>
      ) : (
        <Card surface="raised" style={{ maxWidth: '560px' }}>
          <div className={styles.formStack}>
            <Input
              label="Team Name"
              maxLength={INPUT_LIMITS.teamName}
              value={teamName}
              onValueChange={setTeamName}
            />
            <div className={styles.rowActions}>
              <Button
                variant="primary"
                disabled={renameMutation.isPending}
                onClick={() => {
                  renameMutation.mutate();
                }}
              >
                Save Team Name
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  leaveMutation.mutate();
                }}
              >
                Leave Team
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteMutation.mutate();
                }}
              >
                Delete Team
              </Button>
            </div>
          </div>
        </Card>
      )}
    </AuthenticatedShell>
  );
}
