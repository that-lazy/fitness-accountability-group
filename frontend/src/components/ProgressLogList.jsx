import PropTypes from 'prop-types';
import dayjs from 'dayjs';

export const ProgressLogList = ({ logs }) => (
  <div className="card space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold">Recent activity</h3>
      <span className="text-xs text-slate-500 dark:text-slate-400">Latest 20 entries</span>
    </div>
    {logs.length === 0 ? (
      <p className="text-sm text-slate-500 dark:text-slate-400">No progress logged yet.</p>
    ) : (
      <ul className="space-y-2">
        {logs.map((log) => (
          <li key={log._id} className="rounded-xl border border-slate-200/70 bg-white/60 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <p className="font-medium text-slate-900 dark:text-white">{log.activity}</p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {dayjs(log.date).format('MMM D, YYYY h:mm a')}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{log.userId?.name || 'Someone'}</span>
              {typeof log.value === 'number' ? <span>{log.value}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

ProgressLogList.propTypes = {
  logs: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      activity: PropTypes.string.isRequired,
      value: PropTypes.number,
      date: PropTypes.string,
      userId: PropTypes.shape({
        name: PropTypes.string,
      }),
    })
  ),
};

ProgressLogList.defaultProps = {
  logs: [],
};
