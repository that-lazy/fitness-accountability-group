import { Link } from 'react-router-dom';

import { ThemeToggle } from '../components/ThemeToggle.jsx';

export const LandingPage = () => (
  <div className="flex min-h-screen flex-col bg-gradient-to-br from-emerald-50 via-white to-emerald-100 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
    <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="container-tight flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg">
            <span className="text-lg font-bold">FA</span>
          </div>
          <div>
            <p className="text-lg font-semibold">Fitness Accountability Group</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Achieve more together.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="btn-secondary"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="btn-primary"
          >
            Get started
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>

    <main className="flex flex-1 items-center">
      <section className="container-tight grid gap-16 py-16 lg:grid-cols-2 lg:items-center">
        <div className="space-y-8">
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-4 py-1 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            Accountability • Real-time motivation
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Build stronger habits with your fitness accountability squad
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Create and join focused communities, log daily workouts, compete in uplifting challenges, and see your progress in real-time.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary text-base">
              Start for free
            </Link>
            <Link to="/login" className="btn-secondary text-base">
              I already have an account
            </Link>
          </div>
        </div>
        <div className="relative h-full w-full">
          <div className="card relative overflow-hidden">
            <div className="absolute -top-20 right-10 h-48 w-48 rounded-full bg-emerald-200/60 blur-3xl" />
            <div className="absolute -bottom-20 left-10 h-52 w-52 rounded-full bg-emerald-300/40 blur-3xl" />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Weekly Progress</p>
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                  +38% this month
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Active members</p>
                  <p className="mt-2 text-3xl font-semibold">128</p>
                  <p className="text-xs text-emerald-500">+12 new this week</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Total workouts</p>
                  <p className="mt-2 text-3xl font-semibold">1,482</p>
                  <p className="text-xs text-emerald-500">+213 this week</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                <p className="text-sm text-slate-500 dark:text-slate-400">Current challenge</p>
                <p className="mt-2 text-lg font-semibold">September Streak Sprint</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Maintain a daily activity streak for 10 days. 64 members participating.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
);
