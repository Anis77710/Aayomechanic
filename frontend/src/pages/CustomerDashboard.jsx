import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { Car, Calendar, AlertTriangle, ChevronRight } from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/bookings/my'), api.get('/vehicles')])
      .then(([b, v]) => { setBookings(b.data.bookings.slice(0, 5)); setVehicles(v.data.vehicles); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const activeBookings = bookings.filter(b =>
    ['Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress'].includes(b.status)
  );

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Hello, <span className="text-red-500">{user.name}</span> 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your vehicles and bookings</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link to="/book" className="bg-red-600 text-white rounded-2xl p-5 hover:bg-red-700 transition flex items-center gap-4 group">
          <Calendar className="w-8 h-8 opacity-80 group-hover:scale-110 transition" />
          <div>
            <div className="font-bold text-lg">Book Service</div>
            <div className="text-sm opacity-75">Schedule a mechanic</div>
          </div>
        </Link>
        <Link to="/vehicles" className="bg-[#111] border border-[#222] text-white rounded-2xl p-5 hover:border-red-600/50 transition flex items-center gap-4 group">
          <Car className="w-8 h-8 text-blue-400 group-hover:scale-110 transition" />
          <div>
            <div className="font-bold text-lg">My Vehicles</div>
            <div className="text-sm text-gray-500">{vehicles.length} registered</div>
          </div>
        </Link>
        <Link to="/emergency" className="bg-[#1a0a0a] border border-red-900/50 text-white rounded-2xl p-5 hover:border-red-600 transition flex items-center gap-4 group">
          <AlertTriangle className="w-8 h-8 text-red-500 group-hover:scale-110 transition" />
          <div>
            <div className="font-bold text-lg">Need Help Now</div>
            <div className="text-sm text-gray-500">Emergency breakdown</div>
          </div>
        </Link>
      </div>

      {/* Active Bookings */}
      {activeBookings.length > 0 && (
        <div className="mb-8">
          <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            Active Bookings
          </h2>
          <div className="space-y-2">
            {activeBookings.map((b) => (
              <Link key={b._id} to={`/bookings/${b._id}`}
                className="bg-[#111] border border-red-600/20 rounded-2xl p-4 flex items-center justify-between hover:border-red-600/40 transition">
                <div>
                  <div className="font-medium text-white">{b.serviceId?.serviceName}</div>
                  <div className="text-sm text-gray-500">{b.vehicleId?.brand} {b.vehicleId?.model} · {new Date(b.bookingDate).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-white">Recent Bookings</h2>
          <Link to="/bookings" className="text-sm text-red-500 hover:text-red-400 transition">View all</Link>
        </div>
        {bookings.length === 0 ? (
          <div className="bg-[#111] border border-dashed border-[#333] rounded-2xl p-12 text-center">
            <Calendar className="w-10 h-10 mx-auto mb-3 text-gray-700" />
            <p className="font-medium text-gray-500">No bookings yet</p>
            <p className="text-sm mt-1 text-gray-600">Book your first service to get started</p>
            <Link to="/book" className="mt-4 inline-block bg-red-600 text-white text-sm px-6 py-2 rounded-xl hover:bg-red-700 transition">
              Book Now
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => (
              <Link key={b._id} to={`/bookings/${b._id}`}
                className="bg-[#111] border border-[#222] rounded-2xl p-4 flex items-center justify-between hover:border-[#333] transition">
                <div>
                  <div className="font-medium text-white">{b.serviceId?.serviceName}</div>
                  <div className="text-sm text-gray-500">{b.vehicleId?.brand} {b.vehicleId?.model} · {new Date(b.bookingDate).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
