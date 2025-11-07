import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
    <div className="card max-w-xl space-y-4">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Page not found</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        The page you&apos;re looking for has moved or doesn&apos;t exist. Let&apos;s get you back on track.
      </p>
      <Link to="/" className="btn-primary inline-flex items-center">
        Go home
      </Link>
    </div>
  </div>
);
