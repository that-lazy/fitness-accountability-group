import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import { ThemeToggle } from './ThemeToggle.jsx';
import { useAuth } from '../state/AuthContext.jsx';

export const AppShell = ({ title, description, actions, children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="container-tight flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow">
                <span className="text-lg font-bold">FA</span>
              </div>
              <div>
                <p className="text-base font-semibold text-slate-900 dark:text-white">{title}</p>
                {description ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
                ) : null}
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
            <button type="button" onClick={logout} className="btn-secondary">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="container-tight py-10">
        {actions ? <div className="mb-6 flex flex-wrap items-center gap-3">{actions}</div> : null}
        {children}
      </main>
    </div>
  );
};

AppShell.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  actions: PropTypes.node,
  children: PropTypes.node.isRequired,
};

AppShell.defaultProps = {
  title: 'Fitness Accountability Group',
  description: 'Stay motivated with your crew',
  actions: null,
};
