import { lazy, Suspense, useState } from 'react';
import type { InfoModalKind } from './FooterDialogs';
import styles from './Layout.module.css';

const FooterDialogs = lazy(async () => {
  const mod = await import('./FooterDialogs');
  return { default: mod.FooterDialogs };
});

export interface FooterProps {
  authenticated?: boolean;
  onSubmitReview?: (content: string) => Promise<void>;
}

export function Footer({ authenticated = false, onSubmitReview }: FooterProps) {
  const [infoModal, setInfoModal] = useState<InfoModalKind>(null);
  const [reviewOpen, setReviewOpen] = useState(false);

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

      {infoModal !== null || reviewOpen ? (
        <Suspense fallback={null}>
          <FooterDialogs
            infoModal={infoModal}
            onCloseInfo={() => {
              setInfoModal(null);
            }}
            reviewOpen={reviewOpen}
            onCloseReview={() => {
              setReviewOpen(false);
            }}
            onSubmitReview={onSubmitReview}
          />
        </Suspense>
      ) : null}
    </footer>
  );
}
