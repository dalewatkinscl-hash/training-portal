import { NavLink } from 'react-router-dom';
import { Home, LogOut, Shield } from 'lucide-react';
import AmbientBackground from './AmbientBackground';
import ClThemeToggle from './ClThemeToggle';
import DigitalClock from './DigitalClock';
import LanguageMenu from './LanguageMenu';
import { useI18n } from '../i18n/LanguageProvider';
import { EMPLOYEE_HOME_URL, canAdmin, canTrain } from '../lib/training';

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-[var(--cl-nav-active-bg)] text-[var(--cl-nav-active-fg)] border border-[var(--cl-border-accent)]'
      : 'text-cl-muted hover:text-cl-fg hover:bg-[var(--cl-surface-hover)] border border-transparent'
  }`;

export default function AppShell({ portalUser, role, onLogout, children }) {
  const trainer = canTrain(role);
  const admin = canAdmin(role);
  const { t } = useI18n();
  const roleKey = `role.${role || 'employee'}`;
  const roleLabel = t(roleKey) === roleKey ? (role || 'employee') : t(roleKey);

  return (
    <div className="min-h-screen relative">
      <AmbientBackground />
      <header className="sticky top-0 z-30 bg-[var(--cl-bg-elevated)] border-b border-[var(--cl-border)]">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--cl-nav-active-bg)] border border-[var(--cl-border-accent)] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-[var(--cl-accent)]" />
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--cl-accent)]">{t('shell.brand')}</p>
              <h1 className="text-lg font-semibold text-cl-fg leading-tight">{t('shell.title')}</h1>
            </div>
          </div>
          <DigitalClock />
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <span className="text-xs text-cl-muted px-2.5 py-1 rounded-full border border-[var(--cl-border)] bg-[var(--cl-surface)]">
              {portalUser?.fullName || portalUser?.email} · {roleLabel}
            </span>
            <ClThemeToggle />
            <LanguageMenu />
            <a
              href={EMPLOYEE_HOME_URL}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--cl-border)] text-sm text-cl-fg hover:bg-[var(--cl-surface-hover)] transition-colors"
            >
              <Home className="w-4 h-4 text-[var(--cl-accent)]" />
              Employee Portal
            </a>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--cl-border)] text-sm text-cl-muted hover:text-cl-fg hover:bg-[var(--cl-surface-hover)] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t('shell.logout')}
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 pb-3 flex gap-2 flex-wrap">
          <NavLink to="/" end className={linkClass}>
            {t('nav.myRecords')}
          </NavLink>
          {trainer && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                {t('nav.dashboard')}
              </NavLink>
              <NavLink to="/employees" className={linkClass}>
                {t('nav.employees')}
              </NavLink>
              <NavLink to="/matrix" className={linkClass}>
                {t('nav.matrix')}
              </NavLink>
              <NavLink to="/courses" className={linkClass}>
                {t('nav.catalogue')}
              </NavLink>
              <NavLink to="/log" className={linkClass}>
                {t('nav.logCourse')}
              </NavLink>
              <NavLink to="/required" className={linkClass}>
                {t('nav.required')}
              </NavLink>
            </>
          )}
          {admin && (
            <>
              <NavLink to="/admin/amend" className={linkClass}>
                {t('nav.amendRecords')}
              </NavLink>
              <NavLink to="/admin" className={linkClass}>
                {t('nav.admin')}
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="relative z-10 max-w-[1600px] mx-auto px-4 py-6 animate-fade-in">{children}</main>
    </div>
  );
}
