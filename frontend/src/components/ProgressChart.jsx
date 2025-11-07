import PropTypes from 'prop-types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';

const formatDate = (value) => dayjs(value).format('MMM D');

export const ProgressChart = ({ data }) => (
  <div className="card">
    <h3 className="text-lg font-semibold">Group activity</h3>
    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
      Totals of logged progress per day.
    </p>
    <div className="mt-4 h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" tickFormatter={formatDate} stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip
            labelFormatter={(value) => formatDate(value)}
            contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderRadius: '12px', border: 'none' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#10b981"
            fillOpacity={1}
            fill="url(#colorValue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
);

ProgressChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      total: PropTypes.number.isRequired,
    })
  ),
};

ProgressChart.defaultProps = {
  data: [],
};
