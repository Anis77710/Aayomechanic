import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { Calendar, ChevronRight } from 'lucide-react';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api.get('/bookings/my').then(({ data }) => setBookings(data.bookings)).finally(() => setLoading(false));
  }, []);

  const statuses = ['All', 'Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress', 'Completed', 'Cancelled'];
  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-white mb-6">My <span className="text-red-600">Bookings</span></h1>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition ${filter === s ? 'bg-red-600 text-white' : 'bg-[#111] border border-[#222] text-gray-400 hover:border-[#444] hover:text-white'}`}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#111] border border-dashed border-[#333] rounded-2xl p-12 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-700" />
          <p className="font-medium text-gray-500">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((b) => (
            <Link key={b._id} to={`/bookings/${b._id}`}
              className="bg-[#111] border border-[#222] rounded-2xl p-4 flex items-center justify-between hover:border-[#333] transition">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-white">{b.serviceId?.serviceName}</div>
                <div className="text-sm text-gray-500 mt-0.5 truncate">
                  {b.vehicleId?.brand} {b.vehicleId?.model} · <span className="text-red-500/80">NPR {b.priceAtBooking?.toLocaleString()}</span>
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  {new Date(b.bookingDate).toLocaleDateString('en-NP', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                <StatusBadge status={b.status} />
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
