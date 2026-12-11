import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../ui/Button';
import styles from './Layout.module.css';

export interface NavbarProps {
  authenticated?: boolean;
  onLogout?: () => void;
}

const AUTH_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/builder', label: 'Builder' },
  { to: '/plotter', label: 'Plotter' },
  { to: '/teams', label: 'Teams' },
  { to: '/profile', label: 'Profile' },
];

export function Navbar({ authenticated = false, onLogout }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.brandGroup}>
          <NavLink className={styles.brand} to={authenticated ? '/home' : '/'} aria-label="Schedula home">
            <img src="/assets/logo.png" alt="Schedula logo" className={styles.logo} />
            <span>Schedula</span>
          </NavLink>
          <button
            type="button"
            className={styles.themeBtn}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          {authenticated ? (
            <>
              {AUTH_LINKS.map((item) => (
                <NavLink key={item.to} to={item.to} className={styles.navLink}>
                  {item.label}
                </NavLink>
              ))}
              {onLogout ? (
                <Button size="sm" onClick={onLogout}>
                  Log Out
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <NavLink to="/login" className={styles.navLink}>
                Log In
              </NavLink>
              <NavLink to="/signup" className={styles.navLink}>
                Create Account
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
