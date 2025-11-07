import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';

export const GroupCard = ({ group }) => (
  <div className="card flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{group.name}</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{group.description}</p>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
        <Users className="h-4 w-4" />
        {group.members?.length ?? 1}
      </span>
    </div>
    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
      <p>Invite code: {group.inviteCode}</p>
      <p>Created {new Date(group.createdAt ?? Date.now()).toLocaleDateString()}</p>
    </div>
    <div className="flex gap-3">
      <Link to={`/groups/${group._id}`} className="btn-primary flex-1">
        View dashboard
      </Link>
    </div>
  </div>
);

GroupCard.propTypes = {
  group: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    inviteCode: PropTypes.string,
    members: PropTypes.arrayOf(PropTypes.any),
    createdAt: PropTypes.string,
  }).isRequired,
};
