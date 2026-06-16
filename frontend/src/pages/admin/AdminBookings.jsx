import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [assigning, setAssigning] = useState(null);
  const [selectedMechanic, setSelectedMechanic] = useState({});

  const fetchAll = () =>
    Promise.all([api.get('/admin/bookings'), api.get('/admin/mechanics')]).then(([b, m]) => {
      setBookings(b.data.bookings);
      setMechanics(m.data.mechanics.filter((m) => m.verified));
    });

  useEffect(() => { fetchAll().finally(() => setLoading(false)); }, []);

  const assign = async (bookingId) => {
    const mechanicId = selectedMechanic[bookingId];
    if (!mechanicId) return toast.error('Select a mechanic first');
    setAssigning(bookingId);
    try {
      await api.put(`/admin/bookings/${bookingId}/assign`, { mechanicId });
      toast.success('Mechanic assigned!');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally { setAssigning(null); }
  };

  const cancel = async (bookingId) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.put(`/admin/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const allStatuses = ['All', 'Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress', 'Completed', 'Cancelled'];
  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-white mb-6">All <span className="text-red-600">Bookings</span></h1>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {allStatuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition ${filter === s ? 'bg-red-600 text-white' : 'bg-[#111] border border-[#222] text-gray-400 hover:border-[#444] hover:text-white'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="text-gray-600 text-center py-12">No bookings found</p>
        )}
        {filtered.map((b) => (
          <div key={b._id} className="bg-[#111] border border-[#222] rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-white">{b.serviceId?.serviceName}</span>
                  {b.type === 'emergency' && <span className="text-xs text-red-500 font-medium">🚨 Emergency</span>}
                </div>
                <div className="text-sm text-gray-400">Customer: {b.customerId?.name} ({b.customerId?.phone})</div>
                <div className="text-sm text-gray-400">Vehicle: {b.vehicleId?.brand} {b.vehicleId?.model} — {b.vehicleId?.registrationNumber}</div>
                <div className="text-xs text-gray-600 mt-1">{new Date(b.bookingDate).toLocaleString()}</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={b.status} />
                <span className="text-sm font-bold text-red-400">NPR {b.priceAtBooking?.toLocaleString()}</span>
              </div>
            </div>

            {b.mechanicId && (
              <div className="text-sm text-gray-400 bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-3 mb-4">
                Assigned: <span className="text-white font-medium">{b.mechanicId.name}</span>
                <span className="text-gray-500"> ({b.mechanicId.workshopName})</span>
              </div>
            )}

            {b.status === 'Pending' && (
              <div className="flex gap-2 mt-3">
                <select value={selectedMechanic[b._id] || ''}
                  onChange={(e) => setSelectedMechanic({ ...selectedMechanic, [b._id]: e.target.value })}
                  className="flex-1 select-dark text-sm py-2">
                  <option value="">Select a mechanic</option>
                  {mechanics.map((m) => (
                    <option key={m._id} value={m._id}>{m.name} — {m.workshopName}</option>
                  ))}
                </select>
                <button onClick={() => assign(b._id)} disabled={assigning === b._id}
                  className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-red-700 disabled:opacity-50 transition">
                  {assigning === b._id ? 'Assigning...' : 'Assign'}
                </button>
              </div>
            )}

            {['Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress'].includes(b.status) && (
              <button onClick={() => cancel(b._id)}
                className="mt-3 text-xs text-gray-600 hover:text-red-500 transition">
                Cancel Booking
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
