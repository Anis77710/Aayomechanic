import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MapPin, User, Wrench, Calendar, Star } from 'lucide-react';

const STATUS_STEPS = ['Pending', 'Mechanic Assigned', 'Accepted', 'On The Way', 'In Progress', 'Completed'];

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchBooking = () =>
    api.get(`/bookings/${id}`).then(({ data }) => setBooking(data.booking)).catch(() => navigate('/bookings'));

  useEffect(() => { fetchBooking().finally(() => setLoading(false)); }, [id]);

  const handleCancel = async () => {
    if (!confirm('Cancel this booking?')) return;
    setCancelling(true);
    try {
      await api.put(`/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      fetchBooking();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally { setCancelling(false); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post(`/reviews/booking/${id}`, review);
      toast.success('Review submitted!');
      fetchBooking();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!booking) return null;

  const currentStep = STATUS_STEPS.indexOf(booking.status);
  const canCancel = ['Pending', 'Accepted', 'Mechanic Assigned', 'On The Way', 'In Progress'].includes(booking.status);
  const canReview = booking.status === 'Completed' && !booking.reviewSubmitted && user?.role === 'customer';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">{booking.serviceId?.serviceName}</h1>
          <p className="text-xs text-gray-600 mt-1">Ref: {booking._id}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {/* Status Progress */}
      {booking.status !== 'Cancelled' && (
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5 mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Booking Progress</h2>
          <div className="flex items-center">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition ${i <= currentStep ? 'bg-red-600 border-red-600 text-white' : 'border-[#444] text-gray-600'}`}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <span className="text-gray-500 text-center leading-tight" style={{ fontSize: '9px' }}>{step}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 -mt-5 transition ${i < currentStep ? 'bg-red-600' : 'bg-[#333]'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Details */}
      <div className="bg-[#111] border border-[#222] rounded-2xl p-5 mb-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-600/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Wrench className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <div className="text-xs text-gray-500">Service</div>
            <div className="font-medium text-white">{booking.serviceId?.serviceName} — <span className="text-red-400">NPR {booking.priceAtBooking?.toLocaleString()}</span></div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Calendar className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="text-xs text-gray-500">Booking Date</div>
            <div className="font-medium text-white">{new Date(booking.bookingDate).toLocaleString()}</div>
          </div>
        </div>
        {booking.vehicleId && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1a1a1a] rounded-xl flex items-center justify-center flex-shrink-0 text-lg">🏍️</div>
            <div>
              <div className="text-xs text-gray-500">Vehicle</div>
              <div className="font-medium text-white">{booking.vehicleId.brand} {booking.vehicleId.model} — {booking.vehicleId.registrationNumber}</div>
            </div>
          </div>
        )}
        {booking.mechanicId && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-green-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500">Mechanic</div>
              <div className="font-medium text-white">{booking.mechanicId.name}</div>
              <div className="text-sm text-gray-500">{booking.mechanicId.workshopName} · {booking.mechanicId.phone}</div>
            </div>
          </div>
        )}
        {booking.location && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <div className="text-xs text-gray-500">Location</div>
              <div className="text-sm text-gray-400">{booking.location.lat.toFixed(5)}, {booking.location.lng.toFixed(5)}</div>
            </div>
          </div>
        )}
        {booking.notes && (
          <div className="border-t border-[#1a1a1a] pt-4">
            <div className="text-xs text-gray-500 mb-1">Notes</div>
            <p className="text-sm text-gray-400">{booking.notes}</p>
          </div>
        )}
      </div>

      {/* Service Photos */}
      {booking.servicePhotos?.length > 0 && (
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5 mb-4">
          <h2 className="text-sm font-semibold text-gray-400 mb-3">Service Photos</h2>
          <div className="grid grid-cols-3 gap-2">
            {booking.servicePhotos.map((url, i) => (
              <img key={i} src={url} alt={`Service photo ${i + 1}`} className="rounded-xl object-cover aspect-square" />
            ))}
          </div>
        </div>
      )}

      {/* Cancel */}
      {canCancel && user?.role === 'customer' && (
        <button onClick={handleCancel} disabled={cancelling}
          className="w-full border border-red-600/30 text-red-500 py-3 rounded-xl text-sm font-medium hover:bg-red-600/10 transition mb-4 disabled:opacity-50">
          {cancelling ? 'Cancelling...' : 'Cancel Booking'}
        </button>
      )}

      {/* Review */}
      {canReview && (
        <div className="bg-[#111] border border-[#222] rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-4">Rate your experience</h2>
          <form onSubmit={handleReview} className="space-y-4">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setReview({ ...review, rating: star })}
                  className="transition hover:scale-110">
                  <Star className="w-8 h-8 transition" fill={star <= review.rating ? '#facc15' : 'none'}
                    stroke={star <= review.rating ? '#facc15' : '#4b5563'} />
                </button>
              ))}
            </div>
            <textarea required value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Share your experience with this mechanic..."
              rows={3} className="textarea-dark" />
            <button type="submit" disabled={submittingReview}
              className="w-full bg-red-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
