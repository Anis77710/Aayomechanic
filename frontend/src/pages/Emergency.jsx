import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { AlertTriangle, MapPin, Loader2 } from 'lucide-react';

export default function Emergency() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/vehicles').then(({ data }) => {
      setVehicles(data.vehicles);
      if (data.vehicles.length > 0) setVehicleId(data.vehicles[0]._id);
    });
  }, []);

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        toast.success('Location captured');
        setLoadingLocation(false);
      },
      () => { toast.error('Could not get location'); setLoadingLocation(false); }
    );
  };

  const handleSubmit = async () => {
    if (!vehicleId) return toast.error('Please select a vehicle');
    if (!lat || !lng) return toast.error('Please capture your location first');

    setSubmitting(true);
    try {
      const { data } = await api.post('/emergency', { vehicleId, lat, lng });
      toast.success('Help is on the way!');
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No mechanics available nearby right now');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Emergency Breakdown</h1>
        <p className="text-gray-500 text-sm mb-8">
          We&apos;ll find the nearest available mechanic and dispatch them immediately.
        </p>

        {vehicles.length === 0 ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800 mb-6">
            You need to add a vehicle before requesting emergency assistance.
          </div>
        ) : (
          <>
            <div className="mb-4 text-left">
              <label className="text-sm font-medium text-gray-700 block mb-1">Which vehicle?</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>{v.brand} {v.model} — {v.registrationNumber}</option>
                ))}
              </select>
            </div>

            <button
              onClick={getLocation}
              disabled={loadingLocation}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-600 hover:border-red-400 hover:text-red-500 transition mb-6 disabled:opacity-60"
            >
              {loadingLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              {lat ? `📍 ${lat.toFixed(4)}, ${lng.toFixed(4)}` : 'Capture My Location'}
            </button>
          </>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting || vehicles.length === 0}
          className="w-full bg-red-500 text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-600 transition disabled:opacity-60"
        >
          {submitting ? 'Finding mechanic...' : '🚨 Request Help Now'}
        </button>

        <p className="text-xs text-gray-400 mt-4">
          We search for verified mechanics within 10 km of your location.
        </p>
      </div>
    </div>
  );
}
