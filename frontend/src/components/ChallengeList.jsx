// frontend/src/components/ChallengeList.jsx
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import { CalendarDays, Medal, Trophy } from 'lucide-react';

export const ChallengeList = ({ challenges, currentUserId, onJoin, onComplete, actionState }) => (
  <div className="card space-y-4">
    <div className="flex items-center gap-2">
      <CalendarDays className="h-5 w-5 text-emerald-500" />
      <h3 className="text-lg font-semibold">Challenges</h3>
    </div>
    {challenges.length === 0 ? (
      <p className="text-sm text-slate-500 dark:text-slate-400">No challenges created yet.</p>
    ) : (
      <ul className="space-y-3">
        {challenges.map((challenge) => {
          const participantIds = challenge.participants?.map((p) => p._id || p) ?? [];
          const hasJoined = participantIds.some((id) => id === currentUserId);
          const isCompleted = Boolean(challenge.completed?.[currentUserId]);
          const starts = dayjs(challenge.startDate);
          const ends = dayjs(challenge.endDate);
          const now = dayjs();
          const status = now.isBefore(starts)
            ? 'Upcoming'
            : now.isAfter(ends)
            ? 'Completed'
            : 'In progress';

          return (
            <li
              key={challenge._id}
              className="rounded-xl border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{challenge.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{challenge.description}</p>
                </div>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-300">{status}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {dayjs(challenge.startDate).format('MMM D')} - {dayjs(challenge.endDate).format('MMM D, YYYY')}
                </span>
                <span>{challenge.participants?.length ?? 0} participants</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {!hasJoined ? (
                  <button
                    type="button"
                    className="btn-secondary text-xs"
                    onClick={() => onJoin(challenge._id)}
                    disabled={actionState === `join:${challenge._id}`}
                  >
                    {actionState === `join:${challenge._id}` ? (
                      <span className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" /> Joining...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" /> Join challenge
                      </span>
                    )}
                  </button>
                ) : !isCompleted ? (
                  <button
                    type="button"
                    className="btn-primary text-xs"
                    onClick={() => onComplete(challenge._id)}
                    disabled={actionState === `complete:${challenge._id}`}
                  >
                    {actionState === `complete:${challenge._id}` ? 'Updating...' : 'Mark complete'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                    <Medal className="h-4 w-4" /> Completed
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);

ChallengeList.propTypes = {
  challenges: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      description: PropTypes.string,
      participants: PropTypes.array,
      completed: PropTypes.object,
      startDate: PropTypes.string,
      endDate: PropTypes.string,
    })
  ),
  currentUserId: PropTypes.string,
  onJoin: PropTypes.func.isRequired,
  onComplete: PropTypes.func.isRequired,
  actionState: PropTypes.string,
};

ChallengeList.defaultProps = {
  challenges: [],
  currentUserId: undefined,
  actionState: null,
};