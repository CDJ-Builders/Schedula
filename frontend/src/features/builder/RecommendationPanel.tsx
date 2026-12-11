import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { schedulesApi } from '../../api/schedules.api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { Toast } from '../../components/ui/Toast';
import styles from '../shared/Features.module.css';

export interface RecommendationPanelProps {
  scheduleId: string | null;
}

export function RecommendationPanel({ scheduleId }: RecommendationPanelProps) {
  const [durationHours, setDurationHours] = useState('1');
  const [meetingType, setMeetingType] = useState('study');

  const recommendMutation = useMutation({
    mutationFn: () => {
      if (!scheduleId) {
        return Promise.reject(new Error('Save the schedule first before requesting recommendations.'));
      }
      return schedulesApi.recommend(scheduleId, {
        duration_hours: Number(durationHours),
        meeting_type: meetingType,
      });
    },
  });

  const rawCandidates = recommendMutation.data?.candidates;
  const candidates = Array.isArray(rawCandidates) ? rawCandidates : [];

  return (
    <Card>
      <h2>Smart Schedule Recommendations</h2>
      <div className={styles.formStack}>
        <div className={styles.grid2}>
          <Dropdown
            label="Duration (hours)"
            value={durationHours}
            onValueChange={setDurationHours}
            options={[
              { value: '1', label: '1 hour' },
              { value: '2', label: '2 hours' },
              { value: '3', label: '3 hours' },
            ]}
          />
          <Dropdown
            label="Meeting Type"
            value={meetingType}
            onValueChange={setMeetingType}
            options={[
              { value: 'study', label: 'Study Session' },
              { value: 'project', label: 'Project Work' },
              { value: 'org', label: 'Org / Meeting' },
            ]}
          />
        </div>

        <Button
          variant="success"
          disabled={!scheduleId || recommendMutation.isPending}
          onClick={() => {
            recommendMutation.mutate();
          }}
        >
          {recommendMutation.isPending ? 'Finding best slots...' : 'Smart Schedule'}
        </Button>

        {recommendMutation.isError ? (
          <Toast
            kind="error"
            message={
              recommendMutation.error instanceof Error
                ? recommendMutation.error.message
                : 'Recommendation failed.'
            }
          />
        ) : null}

        {recommendMutation.isSuccess && candidates.length === 0 ? (
          <p className={styles.muted}>No candidate slots returned for the current constraints.</p>
        ) : null}

        {candidates.length > 0 ? (
          <div className={styles.listStack}>
            {candidates.map((cand, idx) => {
              const item = cand as Record<string, unknown>;
              const asText = (v: unknown, fallback = '') =>
                typeof v === 'string' || typeof v === 'number' ? String(v) : fallback;
              return (
                <div key={String(idx)} className={styles.blockItem}>
                  <span>
                    {asText(item.weekday)} {asText(item.start_time)} &ndash;{' '}
                    {asText(item.end_time)}
                  </span>
                  <span className={styles.muted}>Score: {asText(item.score, '—')}</span>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
