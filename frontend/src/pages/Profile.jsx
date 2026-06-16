import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Phone, Mail, Calendar, Wrench, Car, Edit2, Check, X } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalBookings: 0, completedBookings: 0, vehicles: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get('/bookings/my'),
      api.get('/vehicles'),
    ]).then(([b, v]) => {
      const bookings = b.data.bookings;
      setRecentBookings(bookings.slice(0, 5));
      setStats({
        totalBookings: bookings.length,
        completedBookings: bookings.filter(bk => bk.status === 'Completed').length,
        vehicles: v.data.vehicles.length,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      const updated = { ...user, ...form };
      localStorage.setItem('user', JSON.stringify(updated));
      window.location.reload();
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-[#111] border border-[#222] rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center text-3xl font-black text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="input-dark max-w-xs" placeholder="Full name" />
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="input-dark max-w-xs" placeholder="Phone" />
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 bg-red-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-red-700 disabled:opacity-50">
                    <Check className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 border border-[#333] text-gray-400 px-4 py-2 rounded-xl text-sm hover:border-gray-500">
                    <X className="w-4 h-4" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-xl font-black text-white">{user.name}</h1>
                  <span className="text-xs bg-red-600/10 text-red-500 border border-red-600/20 px-2 py-0.5 rounded-full capitalize">{user.role}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" />{user.email}</span>
                  <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" />{user.phone}</span>
                  <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />Joined {new Date(user.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
                <button onClick={() => setEditing(true)} className="mt-3 flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition">
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Bookings', value: stats.totalBookings, icon: Wrench, colorClass: 'bg-red-500/10 border-red-500/20', iconClass: 'text-red-500' },
          { label: 'Completed', value: stats.completedBookings, icon: Check, colorClass: 'bg-green-500/10 border-green-500/20', iconClass: 'text-green-500' },
          { label: 'Vehicles', value: stats.vehicles, icon: Car, colorClass: 'bg-blue-500/10 border-blue-500/20', iconClass: 'text-blue-500' },
        ].map(({ label, value, icon: Icon, colorClass, iconClass }) => (
          <div key={label} className="bg-[#111] border border-[#222] rounded-2xl p-4 text-center">
            <div className={`w-10 h-10 rounded-xl ${colorClass} border flex items-center justify-center mx-auto mb-2`}>
              <Icon className={`w-5 h-5 ${iconClass}`} />
            </div>
            <div className="text-2xl font-black text-white">{loading ? '—' : value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="bg-[#111] border border-[#222] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white">Recent Bookings</h2>
          <Link to="/bookings" className="text-xs text-red-500 hover:text-red-400">View all</Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : recentBookings.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            <Wrench className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No bookings yet</p>
            <Link to="/book" className="mt-3 inline-block bg-red-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-red-700">Book a Service</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentBookings.map((b) => (
              <Link key={b._id} to={`/bookings/${b._id}`} className="flex items-center justify-between p-3 rounded-xl bg-[#0d0d0d] hover:bg-[#161616] transition">
                <div>
                  <div className="text-sm font-medium text-white">{b.serviceId?.serviceName}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{new Date(b.bookingDate).toLocaleDateString()} · NPR {b.priceAtBooking?.toLocaleString()}</div>
                </div>
                <StatusBadge status={b.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
