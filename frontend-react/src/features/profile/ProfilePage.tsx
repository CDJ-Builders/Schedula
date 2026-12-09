import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setAccessToken } from '../../api/client';
import { userApi } from '../../api/user.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import { storage } from '../../lib/storage';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';

export function ProfilePage() {
  useDocumentTitle('Profile — Schedula', true);
  const { user, refreshSession } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.name ?? '');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const saveProfileMutation = useMutation({
    mutationFn: () => userApi.updateProfile({ display_name: displayName.trim() }),
    onSuccess: async () => {
      await refreshSession();
      setStatusMsg('Profile saved.');
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => userApi.deleteProfile(),
    onSuccess: () => {
      setAccessToken(null);
      queryClient.clear();
      storage.clearUserPreferencesOnDelete();
      void navigate('/', { replace: true });
    },
  });

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Profile &amp; Account</h1>
          <p className={styles.pageSubtitle}>
            Manage your display name, account details, and deletion preferences.
          </p>
        </div>
      </div>

      {statusMsg ? (
        <div style={{ marginBottom: '16px' }}>
          <Toast kind="success" message={statusMsg} onDismiss={() => { setStatusMsg(null); }} />
        </div>
      ) : null}

      <div className={styles.grid2}>
        <Card surface="raised">
          <h2>Profile Details</h2>
          <form
            className={styles.formStack}
            onSubmit={(e) => {
              e.preventDefault();
              saveProfileMutation.mutate();
            }}
          >
            <Input
              label="Display Name"
              maxLength={INPUT_LIMITS.displayName}
              value={displayName}
              onValueChange={setDisplayName}
            />
            <Input label="Email" value={user?.email ?? ''} readOnly disabled />
            <Button type="submit" variant="success" disabled={saveProfileMutation.isPending}>
              {saveProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
            </Button>
          </form>
        </Card>

        <Card>
          <h2>Danger Zone</h2>
          <p className={styles.muted}>
            Deleting your account permanently removes your profile, schedules, and team memberships.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              setDeleteOpen(true);
            }}
          >
            Delete Account
          </Button>
        </Card>
      </div>

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Confirm Account Deletion"
        description='Type "DELETE" to permanently delete your Schedula account.'
      >
        <form
          className={styles.formStack}
          onSubmit={(e) => {
            e.preventDefault();
            if (confirmText === 'DELETE') {
              deleteAccountMutation.mutate();
            }
          }}
        >
          <Input label='Type "DELETE" to confirm' value={confirmText} onValueChange={setConfirmText} />
          <div className={styles.rowActions} style={{ justifyContent: 'flex-end' }}>
            <Button
              size="sm"
              onClick={() => {
                setDeleteOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="danger"
              disabled={confirmText !== 'DELETE' || deleteAccountMutation.isPending}
            >
              {deleteAccountMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </div>
        </form>
      </Dialog>
    </AuthenticatedShell>
  );
}
