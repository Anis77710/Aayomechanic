import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterMechanic() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', experience: '', workshopName: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form, true);
      toast.success('Registration submitted! Please wait for admin verification.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="w-20 h-20 object-contain mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white">Register as Mechanic</h1>
          <p className="text-gray-500 text-sm mt-1">Your profile will be reviewed by our admin team</p>
        </div>

        <div className="bg-[#111] border border-[#222] rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Full Name', field: 'name', type: 'text', placeholder: 'Ram Prasad Sharma' },
              { label: 'Email', field: 'email', type: 'email', placeholder: 'mechanic@example.com' },
              { label: 'Phone', field: 'phone', type: 'tel', placeholder: '9800000000' },
              { label: 'Workshop Name', field: 'workshopName', type: 'text', placeholder: 'Ram Auto Workshop' },
              { label: 'Years of Experience', field: 'experience', type: 'number', placeholder: '5' },
              { label: 'Password', field: 'password', type: 'password', placeholder: 'Min. 8 characters' },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-400 block mb-1.5">{label}</label>
                <input
                  type={type}
                  required
                  min={field === 'experience' ? '0' : undefined}
                  value={form[field]}
                  onChange={set(field)}
                  placeholder={placeholder}
                  className="input-dark"
                />
              </div>
            ))}

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400">
              Your account will be reviewed and verified by our admin team before you can receive bookings.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Registration'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-red-500 font-medium hover:text-red-400">Login</Link>
        </p>
      </div>
    </div>
  );
}
