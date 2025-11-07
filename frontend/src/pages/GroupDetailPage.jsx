// frontend/src/pages/GroupDetailPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { Activity, Flag, Medal, Users } from 'lucide-react';

import { AppShell } from '../components/AppShell.jsx';
import { Leaderboard } from '../components/Leaderboard.jsx';
import { ProgressChart } from '../components/ProgressChart.jsx';
import { ProgressLogList } from '../components/ProgressLogList.jsx';
import { ChallengeList } from '../components/ChallengeList.jsx';
import { useAuth } from '../state/AuthContext.jsx';
import { useSocket } from '../hooks/useSocket.js';
import { getGroupById } from '../services/groupService.js';
import { getGroupSummary, logProgress } from '../services/progressService.js';
import {
  completeChallenge,
  createChallenge,
  getGroupChallenges,
  joinChallenge,
} from '../services/challengeService.js';

const defaultLogForm = { activity: '', value: '' };
const defaultChallengeForm = {
  title: '',
  description: '',
  startDate: '',
  endDate: '',
};

export const GroupDetailPage = () => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const socket = useSocket(groupId, Boolean(groupId));

  const [group, setGroup] = useState(null);
  const [summary, setSummary] = useState({
    leaderboard: [],
    dailyTotals: [],
    recentLogs: [],
  });
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [logForm, setLogForm] = useState(defaultLogForm);
  const [challengeForm, setChallengeForm] = useState(defaultChallengeForm);

  const [logLoading, setLogLoading] = useState(false);
  const [challengeLoading, setChallengeLoading] = useState(false);
  const [challengeAction, setChallengeAction] = useState(null);

  const currentUserId = user?.id || user?._id;

  const refreshGroup = useCallback(async () => {
    if (!groupId) return;
    const { data } = await getGroupById(groupId);
    setGroup(data.group);
  }, [groupId]);

  const refreshSummary = useCallback(async () => {
    if (!groupId) return;
    const { data } = await getGroupSummary(groupId);
    setSummary({
      leaderboard: data.leaderboard ?? [],
      dailyTotals: data.dailyTotals ?? [],
      recentLogs: data.recentLogs ?? [],
    });
  }, [groupId]);

  const refreshChallenges = useCallback(async () => {
    if (!groupId) return;
    const { data } = await getGroupChallenges(groupId);
    setChallenges(data.challenges ?? []);
  }, [groupId]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (!groupId) return;
      try {
        setLoading(true);
        const [groupRes, summaryRes, challengesRes] = await Promise.all([
          getGroupById(groupId),
          getGroupSummary(groupId),
          getGroupChallenges(groupId),
        ]);

        if (!isMounted) return;

        setGroup(groupRes.data.group);
        setSummary({
          leaderboard: summaryRes.data.leaderboard ?? [],
          dailyTotals: summaryRes.data.dailyTotals ?? [],
          recentLogs: summaryRes.data.recentLogs ?? [],
        });
        setChallenges(challengesRes.data.challenges ?? []);
        setError(null);
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load group details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [groupId]);

  useEffect(() => {
    if (!socket) return () => {};

    const handleProgress = () => {
      refreshSummary().catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Failed to refresh summary after progress update', err);
      });
    };

    const handleChallenge = () => {
      Promise.all([refreshChallenges(), refreshSummary()]).catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Failed to refresh challenges after socket update', err);
      });
    };

    socket.on('progress:new', handleProgress);
    socket.on('challenge:new', handleChallenge);
    socket.on('challenge:update', handleChallenge);

    return () => {
      socket.off('progress:new', handleProgress);
      socket.off('challenge:new', handleChallenge);
      socket.off('challenge:update', handleChallenge);
    };
  }, [socket, refreshChallenges, refreshSummary]);

  const isAdmin = useMemo(() => {
    if (!group || !currentUserId) return false;
    const createdById = typeof group.createdBy === 'string' ? group.createdBy : group.createdBy?._id;
    return createdById === currentUserId;
  }, [group, currentUserId]);

  const metrics = useMemo(() => {
    const leadership = summary.leaderboard ?? [];
    const totalValue = leadership.reduce((acc, entry) => acc + (entry.totalValue || 0), 0);
    const bestStreak = leadership.reduce((acc, entry) => Math.max(acc, entry.streak || 0), 0);
    return {
      totalValue,
      bestStreak,
      activeMembers: leadership.length,
    };
  }, [summary]);

  const handleLogChange = (event) => {
    const { name, value } = event.target;
    setLogForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogSubmit = async (event) => {
    event.preventDefault();
    if (!groupId) return;

    setLogLoading(true);
    setError(null);

    try {
      await logProgress({
        groupId,
        activity: logForm.activity,
        value: logForm.value ? Number(logForm.value) : undefined,
      });
      setLogForm(defaultLogForm);
      await refreshSummary();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log progress.');
    } finally {
      setLogLoading(false);
    }
  };

  const handleChallengeChange = (event) => {
    const { name, value } = event.target;
    setChallengeForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateChallenge = async (event) => {
    event.preventDefault();
    if (!groupId) return;

    if (challengeForm.startDate && challengeForm.endDate) {
      const start = dayjs(challengeForm.startDate);
      const end = dayjs(challengeForm.endDate);
      if (end.isBefore(start)) {
        setError('End date must be after start date.');
        return;
      }
    }

    setChallengeLoading(true);
    setError(null);

    try {
      await createChallenge({
        groupId,
        title: challengeForm.title,
        description: challengeForm.description,
        startDate: challengeForm.startDate,
        endDate: challengeForm.endDate,
      });
      setChallengeForm(defaultChallengeForm);
      await Promise.all([refreshChallenges(), refreshSummary()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create challenge.');
    } finally {
      setChallengeLoading(false);
    }
  };

  const handleJoinChallenge = async (challengeId) => {
    if (!challengeId) return;
    setChallengeAction(`join:${challengeId}`);
    setError(null);

    try {
      await joinChallenge(challengeId);
      await Promise.all([refreshChallenges(), refreshSummary(), refreshGroup()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to join challenge.');
    } finally {
      setChallengeAction(null);
    }
  };

  const handleCompleteChallenge = async (challengeId) => {
    if (!challengeId) return;
    setChallengeAction(`complete:${challengeId}`);
    setError(null);

    try {
      await completeChallenge(challengeId);
      await Promise.all([refreshChallenges(), refreshSummary()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update challenge status.');
    } finally {
      setChallengeAction(null);
    }
  };

  const renderMembers = () => {
    if (!group?.members?.length) {
      return <p className="text-sm text-slate-500 dark:text-slate-400">No members yet.</p>;
    }

    return (
      <ul className="space-y-2">
        {group.members.map((member) => (
          <li
            key={member._id}
            className="flex items-center justify-between rounded-lg border border-slate-200/70 bg-white/70 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-900/70"
          >
            <span className="font-medium text-slate-800 dark:text-slate-100">{member.name}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{member.email}</span>
          </li>
        ))}
      </ul>
    );
  };

  const inviteBadge = group?.inviteCode ? (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
      <Flag className="h-4 w-4" />
      Invite code
      <span className="font-mono text-sm">{group.inviteCode}</span>
    </span>
  ) : null;

  return (
    <AppShell
      title={group?.name || 'Group dashboard'}
      description={group?.description || 'Track progress, challenges, and streaks together.'}
      actions={inviteBadge}
    >
      {error ? (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="card flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          Loading group dashboard...
        </div>
      ) : (
        <section className="grid gap-6 lg:grid-cols-[2fr,1.2fr]">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Active members</p>
                  <p className="text-lg font-semibold">{metrics.activeMembers}</p>
                </div>
              </div>
              <div className="card flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total contributions</p>
                  <p className="text-lg font-semibold">{metrics.totalValue}</p>
                </div>
              </div>
              <div className="card flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <Medal className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Longest streak</p>
                  <p className="text-lg font-semibold">{metrics.bestStreak} days</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <ProgressChart data={summary.dailyTotals} />
              <ProgressLogList logs={summary.recentLogs} />
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold">Log new progress</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Capture your latest workout or achievement to keep the momentum going.
              </p>
              <form className="mt-4 grid gap-4 sm:grid-cols-[2fr,1fr,auto]" onSubmit={handleLogSubmit}>
                <div className="sm:col-span-1">
                  <label htmlFor="activity" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Activity description
                  </label>
                  <input
                    id="activity"
                    name="activity"
                    value={logForm.activity}
                    onChange={handleLogChange}
                    required
                    placeholder="e.g., Ran 5km"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="value" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Value (optional)
                  </label>
                  <input
                    id="value"
                    name="value"
                    type="number"
                    value={logForm.value}
                    onChange={handleLogChange}
                    min="0"
                    placeholder="Points"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="flex items-end">
                  <button type="submit" className="btn-primary" disabled={logLoading}>
                    {logLoading ? 'Saving...' : 'Log progress'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <aside className="space-y-6">
            <Leaderboard entries={summary.leaderboard} />

            <ChallengeList
              challenges={challenges}
              currentUserId={currentUserId}
              onJoin={handleJoinChallenge}
              onComplete={handleCompleteChallenge}
              actionState={challengeAction}
            />

            {isAdmin ? (
              <div className="rounded-xl border border-dashed border-emerald-300/50 bg-emerald-500/5 p-4">
                <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Create a challenge</h4>
                <form className="mt-3 space-y-3" onSubmit={handleCreateChallenge}>
                  <div>
                    <label htmlFor="title" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Title
                    </label>
                    <input
                      id="title"
                      name="title"
                      value={challengeForm.title}
                      onChange={handleChallengeChange}
                      required
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="description" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={challengeForm.description}
                      onChange={handleChallengeChange}
                      rows={2}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="startDate" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Start date
                      </label>
                      <input
                        id="startDate"
                        name="startDate"
                        type="date"
                        value={challengeForm.startDate}
                        onChange={handleChallengeChange}
                        required
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="endDate" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        End date
                      </label>
                      <input
                        id="endDate"
                        name="endDate"
                        type="date"
                        value={challengeForm.endDate}
                        onChange={handleChallengeChange}
                        required
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={challengeLoading}>
                    {challengeLoading ? 'Creating...' : 'Create challenge'}
                  </button>
                </form>
              </div>
            ) : null}

            <div className="card space-y-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-500" />
                <h3 className="text-lg font-semibold">Members</h3>
              </div>
              {renderMembers()}
            </div>
          </aside>
        </section>
      )}
    </AppShell>
  );
};