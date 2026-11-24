import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import AmbientBackground from './AmbientBackground';
import LanguageMenu from './LanguageMenu';
import PortalMenu from './PortalMenu';
import { useI18n } from '../i18n/LanguageProvider';
import { canAdmin, canTrain } from '../lib/training';

const linkClass = ({ isActive }) =>
  `px-2.5 py-1.5 text-sm border-b-2 transition-colors ${
    isActive
      ? 'text-cl-fg border-cl-accent font-medium'
      : 'text-cl-muted border-transparent hover:text-cl-fg'
  }`;

export default function AppShell({ portalUser, role, canRequestTraining = false, onLogout, children }) {
  const trainer = canTrain(role);
  const admin = canAdmin(role);
  const { t } = useI18n();
  const roleKey = `role.${role || 'employee'}`;
  const roleLabel = t(roleKey) === roleKey ? (role || 'employee') : t(roleKey);

  return (
    <div className="min-h-screen relative">
      <AmbientBackground />
      <header className="cl-header">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cl-muted">{t('shell.brand')}</p>
            <h1 className="text-lg font-semibold text-cl-fg leading-tight">{t('shell.title')}</h1>
            <p className="text-xs text-cl-muted">
              {portalUser?.fullName || portalUser?.email} · {roleLabel}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <LanguageMenu />
            <PortalMenu user={portalUser} />
            <button
              type="button"
              onClick={onLogout}
              className="cl-btn-ghost text-cl-muted"
            >
              <LogOut className="w-4 h-4" />
              {t('shell.logout')}
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 flex gap-1 flex-wrap">
          <NavLink to="/" end className={linkClass}>
            {t('nav.myRecords')}
          </NavLink>
          {canRequestTraining && (
            <NavLink to="/requests" className={linkClass}>
              {t('nav.trainingRequest')}
            </NavLink>
          )}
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
                {t('nav.addCourse')}
              </NavLink>
              <NavLink to="/required" className={linkClass}>
                {t('nav.required')}
              </NavLink>
              <NavLink to="/reports" className={linkClass}>
                {t('nav.reports')}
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
      <main className="relative z-10 max-w-[1600px] mx-auto px-4 py-4">{children}</main>
    </div>
  );
}
