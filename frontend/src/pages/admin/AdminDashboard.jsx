import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { Users, Wrench, Calendar, TrendingUp } from 'lucide-react';

const statuses = ['Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress', 'Completed', 'Cancelled'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-white mb-8">Admin <span className="text-red-600">Dashboard</span></h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Customers', value: stats?.totalCustomers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Verified Mechanics', value: stats?.totalMechanics, icon: Wrench, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
          { label: 'Completed Bookings', value: stats?.bookingsByStatus?.Completed || 0, icon: Calendar, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
          { label: 'Commission Revenue', value: `NPR ${(stats?.totalCommissionRevenue || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-[#111] border border-[#222] rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${bg}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div className="text-2xl font-black text-white">{value ?? '—'}</div>
            <div className="text-sm text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Bookings by Status */}
      <div className="bg-[#111] border border-[#222] rounded-2xl p-5 mb-8">
        <h2 className="font-bold text-white mb-4">Bookings by Status</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statuses.map((s) => (
            <div key={s} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-3 text-center">
              <div className="text-xl font-black text-white">{stats?.bookingsByStatus?.[s] || 0}</div>
              <div className="text-xs text-gray-500 mt-1">{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/admin/bookings', label: 'Manage Bookings', desc: 'View and assign mechanics', icon: Calendar, border: 'border-red-600/20 hover:border-red-600/40' },
          { to: '/admin/mechanics', label: 'Manage Mechanics', desc: 'Verify and view mechanics', icon: Wrench, border: 'border-green-600/20 hover:border-green-600/40' },
          { to: '/admin/customers', label: 'Customers', desc: 'View all registered customers', icon: Users, border: 'border-blue-600/20 hover:border-blue-600/40' },
        ].map(({ to, label, desc, icon: Icon, border }) => (
          <Link key={to} to={to} className={`bg-[#111] border ${border} rounded-2xl p-5 transition group`}>
            <Icon className="w-7 h-7 text-gray-500 group-hover:text-red-500 mb-3 transition" />
            <div className="font-bold text-white">{label}</div>
            <div className="text-sm text-gray-500 mt-1">{desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
