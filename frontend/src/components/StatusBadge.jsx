const colors = {
  'Pending': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  'Accepted': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'Mechanic Assigned': 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
  'On The Way': 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  'In Progress': 'bg-red-500/10 text-red-400 border border-red-500/20',
  'Completed': 'bg-green-500/10 text-green-400 border border-green-500/20',
  'Cancelled': 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-500/10 text-gray-400'}`}>
      {status}
    </span>
  );
}
