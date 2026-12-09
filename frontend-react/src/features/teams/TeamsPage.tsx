import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import { storage } from '../../lib/storage';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';
import { useTeams } from './useTeams';

export function TeamsPage() {
  useDocumentTitle('Teams — Schedula', true);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'team' | 'member'>('team');
  const [newTeamName, setNewTeamName] = useState('');
  const [joinCode, setJoinCode] = useState('');

  const { teamsQuery, weekQuery, createMutation, joinMutation, respondProposalMutation } =
    useTeams(selectedTeamId);

  const teams = useMemo(() => teamsQuery.data ?? [], [teamsQuery.data]);

  useEffect(() => {
    if (teams.length > 0 && !selectedTeamId) {
      const firstId = String(teams[0]?.id ?? '');
      if (firstId) setSelectedTeamId(firstId);
    }
  }, [teams, selectedTeamId]);

  useEffect(() => {
    if (selectedTeamId) storage.setSettingsTeamId(selectedTeamId);
  }, [selectedTeamId]);

  const proposals = Array.isArray(weekQuery.data?.proposals)
    ? (weekQuery.data.proposals as Array<Record<string, unknown>>)
    : [];

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Teams &amp; Shared Schedules</h1>
          <p className={styles.pageSubtitle}>
            Compare availability, manage proposals, and coordinate group meetings.
          </p>
        </div>
        {selectedTeamId ? (
          <div className={styles.rowActions}>
            <Button
              size="sm"
              variant={viewMode === 'team' ? 'primary' : 'default'}
              onClick={() => {
                setViewMode('team');
              }}
            >
              Team View
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'member' ? 'primary' : 'default'}
              onClick={() => {
                setViewMode('member');
              }}
            >
              Member View
            </Button>
            <Link to={`/teams/settings?team=${encodeURIComponent(selectedTeamId)}`}>
              Team Settings
            </Link>
          </div>
        ) : null}
      </div>

      {createMutation.isError ? (
        <Toast
          kind="error"
          message={
            createMutation.error instanceof Error
              ? createMutation.error.message
              : 'Unable to create team.'
          }
        />
      ) : null}
      {joinMutation.isError ? (
        <Toast
          kind="error"
          message={
            joinMutation.error instanceof Error ? joinMutation.error.message : 'Unable to join team.'
          }
        />
      ) : null}

      <div className={styles.grid2} style={{ marginBottom: '20px' }}>
        <Card surface="raised">
          <h2>Create a Team</h2>
          <form
            className={styles.formStack}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTeamName.trim()) return;
              createMutation.mutate(newTeamName.trim(), {
                onSuccess: (created) => {
                  setNewTeamName('');
                  setSelectedTeamId(String(created.id));
                },
              });
            }}
          >
            <Input
              label="Team Name"
              maxLength={INPUT_LIMITS.teamName}
              value={newTeamName}
              onValueChange={setNewTeamName}
            />
            <Button type="submit" variant="primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Team'}
            </Button>
          </form>
        </Card>

        <Card surface="raised">
          <h2>Join a Team</h2>
          <form
            className={styles.formStack}
            onSubmit={(e) => {
              e.preventDefault();
              if (!joinCode.trim()) return;
              joinMutation.mutate(joinCode.trim(), {
                onSuccess: (joined) => {
                  setJoinCode('');
                  setSelectedTeamId(String(joined.id));
                },
              });
            }}
          >
            <Input label="Group Code" maxLength={24} value={joinCode} onValueChange={setJoinCode} />
            <Button type="submit" disabled={joinMutation.isPending}>
              {joinMutation.isPending ? 'Joining...' : 'Join Team'}
            </Button>
          </form>
        </Card>
      </div>

      {teams.length > 0 ? (
        <Card>
          <div className={styles.formStack}>
            <Dropdown
              label="Active Team"
              value={selectedTeamId ?? ''}
              onValueChange={setSelectedTeamId}
              options={teams.map((t) => ({ value: String(t.id), label: t.name }))}
            />

            <h3>Meeting Proposals ({String(proposals.length)})</h3>
            {proposals.length === 0 ? (
              <p className={styles.muted}>No active proposals for this team.</p>
            ) : (
              <div className={styles.listStack}>
                {proposals.map((p) => {
                  const pid = typeof p.id === 'string' || typeof p.id === 'number' ? String(p.id) : '';
                  const pTitle = typeof p.title === 'string' ? p.title : 'Proposal';
                  return (
                    <div key={pid} className={styles.blockItem}>
                      <strong>{pTitle}</strong>
                      <div className={styles.rowActions}>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => {
                            if (selectedTeamId) {
                              respondProposalMutation.mutate({
                                teamId: selectedTeamId,
                                proposalId: pid,
                                response: 'accept',
                              });
                            }
                          }}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            if (selectedTeamId) {
                              respondProposalMutation.mutate({
                                teamId: selectedTeamId,
                                proposalId: pid,
                                response: 'reject',
                              });
                            }
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      ) : null}
    </AuthenticatedShell>
  );
}
