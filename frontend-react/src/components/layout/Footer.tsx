import { useState } from 'react';
import { INPUT_LIMITS, enforceTextLimit } from '../../lib/inputLimits';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import styles from './Layout.module.css';

export interface FooterProps {
  authenticated?: boolean;
  onSubmitReview?: (content: string) => Promise<void>;
}

type InfoModalKind = 'terms' | 'privacy' | 'about' | null;

export function Footer({ authenticated = false, onSubmitReview }: FooterProps) {
  const [infoModal, setInfoModal] = useState<InfoModalKind>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleReviewSubmit = async () => {
    const trimmed = reviewText.trim();
    if (!trimmed) {
      setReviewError('Review content cannot be empty.');
      return;
    }
    if (!onSubmitReview) return;
    setSubmitting(true);
    setReviewError(null);
    try {
      await onSubmitReview(trimmed);
      setReviewText('');
      setReviewOpen(false);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to save your review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <span>&copy; {new Date().getFullYear()} Schedula</span>
        <div className={styles.footerLinks}>
          <button
            type="button"
            className={styles.footerBtn}
            onClick={() => {
              setInfoModal('terms');
            }}
          >
            Terms
          </button>
          <button
            type="button"
            className={styles.footerBtn}
            onClick={() => {
              setInfoModal('privacy');
            }}
          >
            Privacy
          </button>
          <button
            type="button"
            className={styles.footerBtn}
            onClick={() => {
              setInfoModal('about');
            }}
          >
            About
          </button>
          {authenticated ? (
            <button
              type="button"
              className={styles.footerBtn}
              onClick={() => {
                setReviewOpen(true);
              }}
            >
              Leave a Review
            </button>
          ) : null}
        </div>
      </div>

      <Dialog
        open={infoModal !== null}
        onOpenChange={(open) => {
          if (!open) setInfoModal(null);
        }}
        title={
          infoModal === 'terms'
            ? 'Terms of Service'
            : infoModal === 'privacy'
              ? 'Privacy Policy'
              : 'About Schedula'
        }
      >
        <p>
          {infoModal === 'terms' &&
            'Schedula is provided for academic and team schedule planning. Users must confirm they are at least 18 years old.'}
          {infoModal === 'privacy' &&
            'Schedula stores only the schedule, preference, and team data required to provide timetable planning.'}
          {infoModal === 'about' &&
            'Schedula helps students and groups build conflict-free schedules and coordinate shared meeting times.'}
        </p>
      </Dialog>

      <Dialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        title="Leave a Review"
        description="Tell us what you think about Schedula. Your feedback helps us improve."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleReviewSubmit();
          }}
        >
          <textarea
            className={styles.reviewTextarea}
            rows={5}
            maxLength={INPUT_LIMITS.reviewContent}
            aria-label="Your review"
            value={reviewText}
            onChange={(e) => {
              const res = enforceTextLimit(e.target.value, INPUT_LIMITS.reviewContent);
              setReviewText(res.value);
              setReviewError(res.error);
            }}
          />
          <div className={styles.reviewMeta}>
            <span role="status" aria-live="polite">
              {reviewError ?? ''}
            </span>
            <span>
              {String(Array.from(reviewText).length)} / {String(INPUT_LIMITS.reviewContent)}
            </span>
          </div>
          <div className={styles.dialogActions}>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setReviewOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting || !reviewText.trim()}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </Dialog>
    </footer>
  );
}
