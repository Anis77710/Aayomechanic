import { useEffect, useState, useRef } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import { Wrench, MapPin, Loader2, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STATUS_ACTIONS = {
  'Mechanic Assigned': [
    { label: 'Accept Job', value: 'Accepted', color: 'bg-green-600 hover:bg-green-700' },
    { label: 'Reject Job', value: 'Pending', color: 'bg-[#222] hover:bg-[#2a2a2a] border border-[#333] text-gray-300' },
  ],
  'Accepted': [{ label: "I'm On The Way", value: 'On The Way', color: 'bg-blue-600 hover:bg-blue-700' }],
  'On The Way': [{ label: 'Start Service', value: 'In Progress', color: 'bg-red-600 hover:bg-red-700' }],
  'In Progress': [{ label: 'Mark Complete ✓', value: 'Completed', color: 'bg-green-600 hover:bg-green-700' }],
};

export default function MechanicDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [filter, setFilter] = useState('Active');
  const fileInputRef = useRef(null);
  const [uploadingBookingId, setUploadingBookingId] = useState(null);

  const fetchBookings = () => api.get('/bookings/mechanic').then(({ data }) => setBookings(data.bookings));
  useEffect(() => { fetchBookings().finally(() => setLoading(false)); }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.put(`/bookings/${id}/status`, { status });
      toast.success(`Status: ${status}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setUpdatingId(null); }
  };

  const handlePhotoUpload = async (bookingId, files) => {
    if (!files.length) return;
    setUploadingId(bookingId);
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('photos', f));
    try {
      await api.post(`/bookings/${bookingId}/photos`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Photos uploaded');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploadingId(null); }
  };

  const updateLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await api.put('/emergency/location', { lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success('Location updated');
      },
      () => toast.error('Could not get location')
    );
  };

  const filterOptions = ['Active', 'Mechanic Assigned', 'Accepted', 'On The Way', 'In Progress', 'Completed', 'All'];
  const activeStatuses = ['Mechanic Assigned', 'Accepted', 'On The Way', 'In Progress'];
  const filtered = filter === 'All' ? bookings
    : filter === 'Active' ? bookings.filter((b) => activeStatuses.includes(b.status))
    : bookings.filter((b) => b.status === filter);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">My <span className="text-red-600">Jobs</span></h1>
          <p className="text-gray-500 text-sm">{user?.workshopName}</p>
        </div>
        <button onClick={updateLocation}
          className="flex items-center gap-2 bg-[#111] border border-[#333] text-gray-300 px-4 py-2 rounded-xl text-sm hover:border-red-600 hover:text-white transition">
          <MapPin className="w-4 h-4" /> Update Location
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {filterOptions.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition ${filter === s ? 'bg-red-600 text-white' : 'bg-[#111] border border-[#222] text-gray-400 hover:border-[#444] hover:text-white'}`}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#111] border border-dashed border-[#333] rounded-2xl p-12 text-center">
          <Wrench className="w-12 h-12 mx-auto mb-3 text-gray-700" />
          <p className="text-gray-500">No jobs here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const actions = STATUS_ACTIONS[b.status] || [];
            return (
              <div key={b._id} className="bg-[#111] border border-[#222] rounded-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-white">{b.serviceId?.serviceName}</span>
                      {b.type === 'emergency' && <span className="text-xs bg-red-600/20 text-red-400 border border-red-600/30 px-2 py-0.5 rounded-full">🚨 Emergency</span>}
                    </div>
                    <div className="text-sm text-gray-400">{b.customerId?.name} · {b.customerId?.phone}</div>
                    <div className="text-xs text-gray-600 mt-1">{new Date(b.bookingDate).toLocaleString()}</div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-4 bg-[#0d0d0d] rounded-xl p-3 border border-[#1a1a1a]">
                  <div><span className="text-gray-600">Vehicle: </span><span className="text-gray-300">{b.vehicleId?.brand} {b.vehicleId?.model}</span></div>
                  <div><span className="text-gray-600">Reg: </span><span className="text-gray-300">{b.vehicleId?.registrationNumber}</span></div>
                  <div><span className="text-gray-600">Price: </span><span className="text-red-400 font-medium">NPR {b.priceAtBooking?.toLocaleString()}</span></div>
                </div>

                {b.notes && (
                  <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3 mb-4 text-sm text-yellow-400/80">
                    📝 {b.notes}
                  </div>
                )}

                {actions.length > 0 && (
                  <div className="flex gap-2 mb-3">
                    {actions.map(({ label, value, color }) => (
                      <button key={value} onClick={() => updateStatus(b._id, value)} disabled={updatingId === b._id}
                        className={`flex-1 text-white py-2.5 rounded-xl text-sm font-medium transition ${color} disabled:opacity-50`}>
                        {updatingId === b._id ? 'Updating...' : label}
                      </button>
                    ))}
                  </div>
                )}

                {(b.status === 'In Progress' || b.status === 'Completed') && (
                  <div>
                    <input type="file" multiple accept="image/*" className="hidden"
                      ref={uploadingBookingId === b._id ? fileInputRef : null}
                      onChange={(e) => handlePhotoUpload(b._id, e.target.files)} />
                    <button onClick={() => { setUploadingBookingId(b._id); setTimeout(() => fileInputRef.current?.click(), 50); }}
                      disabled={uploadingId === b._id}
                      className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-400 border border-[#2a2a2a] hover:border-red-600/30 rounded-xl px-3 py-2 transition">
                      {uploadingId === b._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                      Upload Photos ({b.servicePhotos?.length || 0}/10)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
