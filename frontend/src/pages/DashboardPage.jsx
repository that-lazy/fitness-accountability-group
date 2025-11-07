import { useEffect, useState } from 'react';
import { PlusCircle, Users } from 'lucide-react';

import { AppShell } from '../components/AppShell.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { createGroup, fetchGroups, joinGroup } from '../services/groupService.js';

const defaultCreateForm = { name: '', description: '' };
const defaultJoinForm = { inviteCode: '' };

export const DashboardPage = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createForm, setCreateForm] = useState(defaultCreateForm);
  const [joinForm, setJoinForm] = useState(defaultJoinForm);
  const [error, setError] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const { data } = await fetchGroups();
      setGroups(data.groups ?? []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your groups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreateChange = (event) => {
    const { name, value } = event.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleJoinChange = (event) => {
    const { name, value } = event.target;
    setJoinForm((prev) => ({ ...prev, [name]: value.toUpperCase() }));
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setCreateLoading(true);
    setError(null);
    try {
      const { data } = await createGroup(createForm);
      setGroups((prev) => [data.group, ...prev]);
      setCreateForm(defaultCreateForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create group.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleJoinSubmit = async (event) => {
    event.preventDefault();
    setJoinLoading(true);
    setError(null);
    try {
      const { data } = await joinGroup(joinForm);
      setGroups((prev) => {
        const exists = prev.some((group) => group._id === data.group._id);
        if (exists) return prev;
        return [data.group, ...prev];
      });
      setJoinForm(defaultJoinForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to join group.');
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <AppShell
      title="Fitness Accountability Group"
      description="Your communities and challenges"
      actions={
        <div className="flex flex-wrap gap-3">
          <form onSubmit={handleJoinSubmit} className="flex flex-wrap items-center gap-2">
            <input
              name="inviteCode"
              value={joinForm.inviteCode}
              onChange={handleJoinChange}
              placeholder="Enter invite code"
              required
              className="w-40 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
            <button type="submit" className="btn-secondary" disabled={joinLoading}>
              {joinLoading ? 'Joining...' : 'Join group'}
            </button>
          </form>
        </div>
      }
    >
      <section className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <div className="card flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
              <PlusCircle className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">Create a new accountability group</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Give your group a clear mission and invite teammates to stay on track together.
              </p>
              <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="group-name" className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Group name
                  </label>
                  <input
                    id="group-name"
                    name="name"
                    value={createForm.name}
                    onChange={handleCreateChange}
                    required
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="group-description" className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Description
                  </label>
                  <textarea
                    id="group-description"
                    name="description"
                    value={createForm.description}
                    onChange={handleCreateChange}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={createLoading}>
                  {createLoading ? 'Creating...' : 'Create group'}
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your groups</h2>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                <Users className="h-4 w-4" />
                {groups.length} active
              </div>
            </div>
            {error ? <p className="text-sm text-red-500">{error}</p> : null}
            {loading ? (
              <div className="card flex items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                Loading your groups...
              </div>
            ) : groups.length === 0 ? (
              <div className="card text-sm text-slate-500 dark:text-slate-400">
                You&apos;re not in any groups yet. Create one or join with an invite code to get started.
              </div>
            ) : (
              <div className="grid gap-4">
                {groups.map((group) => (
                  <GroupCard key={group._id} group={group} />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card space-y-3">
            <h3 className="text-base font-semibold">Tips for better accountability</h3>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>• Set clear, measurable goals for each challenge.</li>
              <li>• Celebrate streaks and milestones to keep morale high.</li>
              <li>• Encourage teammates to log workouts daily.</li>
            </ul>
          </div>
          <div className="card space-y-3">
            <h3 className="text-base font-semibold">Coming soon</h3>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>• Habit templates for popular training plans.</li>
              <li>• Integration with wearables and Strava.</li>
              <li>• Group video check-ins and challenges.</li>
            </ul>
          </div>
        </aside>
      </section>
    </AppShell>
  );
};
