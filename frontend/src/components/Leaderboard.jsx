import PropTypes from 'prop-types';
import { Trophy } from 'lucide-react';

const badgeClasses = {
  Legend: 'bg-yellow-500/20 text-yellow-500',
  Warrior: 'bg-orange-500/20 text-orange-500',
  Sprinter: 'bg-emerald-500/20 text-emerald-500',
  Starter: 'bg-sky-500/20 text-sky-500',
  Newbie: 'bg-slate-500/20 text-slate-500',
};

export const Leaderboard = ({ entries }) => (
  <div className="card space-y-4">
    <div className="flex items-center gap-2">
      <Trophy className="h-5 w-5 text-amber-500" />
      <h3 className="text-lg font-semibold">Leaderboard</h3>
    </div>
    {entries.length === 0 ? (
      <p className="text-sm text-slate-500 dark:text-slate-400">No challenge activity yet.</p>
    ) : (
      <ul className="space-y-3">
        {entries.map((entry, index) => (
          <li key={entry.userId} className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-sm font-semibold text-emerald-600 dark:text-emerald-300">
                #{index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{entry.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{entry.totalValue} points • Streak {entry.streak}</p>
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClasses[entry.badge] || badgeClasses.Newbie}`}>
              {entry.badge}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

Leaderboard.propTypes = {
  entries: PropTypes.arrayOf(
    PropTypes.shape({
      userId: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      totalValue: PropTypes.number.isRequired,
      streak: PropTypes.number.isRequired,
      badge: PropTypes.string.isRequired,
    })
  ),
};

Leaderboard.defaultProps = {
  entries: [],
};
