import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { useDocumentTitle } from './useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — Schedula', true);
  return (
    <PublicLayout>
      <Card surface="raised">
        <h1>404 &mdash; Page Not Found</h1>
        <p>The page you requested could not be found.</p>
        <Link to="/">Return to Schedula Home</Link>
      </Card>
    </PublicLayout>
  );
}
