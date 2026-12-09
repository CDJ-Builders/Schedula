import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewsApi } from '../../api/teams.api';
import { AuthenticatedLayout } from '../../components/layout/AppShell';
import { useAuth } from '../../context/AuthContext';

export function AuthenticatedShell({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    void logout().then(() => {
      void navigate('/login', { replace: true });
    });
  };

  const handleSubmitReview = async (content: string) => {
    await reviewsApi.submit(content);
  };

  return (
    <AuthenticatedLayout onLogout={handleLogout} onSubmitReview={handleSubmitReview}>
      {children}
    </AuthenticatedLayout>
  );
}
