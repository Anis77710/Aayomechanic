import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { MapPin, Loader2 } from 'lucide-react';

export default function BookService() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    vehicleId: '', serviceId: '', bookingDate: '', bookingTime: '', notes: '', lat: '', lng: '',
  });
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/vehicles'), api.get('/services')]).then(([v, s]) => {
      setVehicles(v.data.vehicles);
      setServices(s.data.services);
    });
  }, []);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude }));
        toast.success('Location captured');
        setLoadingLocation(false);
      },
      () => { toast.error('Could not get location. Please try again.'); setLoadingLocation(false); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.lat || !form.lng) return toast.error('Please capture your location first');
    const bookingDate = new Date(`${form.bookingDate}T${form.bookingTime}`);
    if (bookingDate <= new Date()) return toast.error('Booking date must be in the future');
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        vehicleId: form.vehicleId, serviceId: form.serviceId, bookingDate,
        lat: parseFloat(form.lat), lng: parseFloat(form.lng), notes: form.notes,
      });
      toast.success('Booking created successfully!');
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  const selectedService = services.find((s) => s._id === form.serviceId);
  const minDate = new Date();
  minDate.setMinutes(minDate.getMinutes() + 30);
  const minDateStr = minDate.toISOString().slice(0, 10);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-white mb-1">Book a <span className="text-red-600">Service</span></h1>
      <p className="text-gray-500 text-sm mb-8">Schedule a mechanic for your vehicle</p>

      {vehicles.length === 0 ? (
        <div className="bg-[#111] border border-yellow-500/20 rounded-2xl p-8 text-center">
          <p className="text-yellow-400 font-semibold mb-1">No vehicles found</p>
          <p className="text-gray-500 text-sm mb-4">Please add a vehicle before booking.</p>
          <button onClick={() => navigate('/vehicles')} className="bg-red-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-red-700 transition">
            Add Vehicle
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-[#111] border border-[#222] rounded-2xl p-6 space-y-5">
          {/* Vehicle */}
          <div>
            <label className="label-dark">Vehicle</label>
            <select required value={form.vehicleId} onChange={set('vehicleId')} className="select-dark">
              <option value="">Select a vehicle</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>{v.brand} {v.model} — {v.registrationNumber}</option>
              ))}
            </select>
          </div>

          {/* Service */}
          <div>
            <label className="label-dark">Service</label>
            <select required value={form.serviceId} onChange={set('serviceId')} className="select-dark">
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>{s.serviceName} — NPR {s.price.toLocaleString()}</option>
              ))}
            </select>
            {selectedService && (
              <p className="text-xs text-gray-600 mt-1.5">{selectedService.description}</p>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-dark">Date</label>
              <input type="date" required min={minDateStr} value={form.bookingDate}
                onChange={set('bookingDate')} className="input-dark" />
            </div>
            <div>
              <label className="label-dark">Time</label>
              <input type="time" required value={form.bookingTime}
                onChange={set('bookingTime')} className="input-dark" />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="label-dark">Service Location</label>
            <button type="button" onClick={getLocation} disabled={loadingLocation}
              className="w-full flex items-center justify-center gap-2 bg-[#0a0a0a] border border-[#333] rounded-xl px-4 py-3 text-sm text-gray-400 hover:border-red-600 hover:text-red-400 transition disabled:opacity-60">
              {loadingLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              {form.lat ? `📍 ${parseFloat(form.lat).toFixed(4)}, ${parseFloat(form.lng).toFixed(4)}` : 'Capture My Location'}
            </button>
          </div>

          {/* Notes */}
          <div>
            <label className="label-dark">Notes <span className="text-gray-600">(optional)</span></label>
            <textarea value={form.notes} onChange={set('notes')} rows={3}
              placeholder="Any specific instructions for the mechanic..."
              className="textarea-dark" />
          </div>

          {/* Price summary */}
          {selectedService && (
            <div className="bg-red-600/10 border border-red-600/20 rounded-xl p-3 flex justify-between text-sm">
              <span className="text-gray-400">Service cost</span>
              <span className="text-red-400 font-bold">NPR {selectedService.price.toLocaleString()}</span>
            </div>
          )}

          <button type="submit" disabled={submitting}
            className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition disabled:opacity-50">
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      )}
    </div>
  );
}
