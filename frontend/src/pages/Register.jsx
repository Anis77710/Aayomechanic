import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
    setLoading(true);
    try {
      await register(form, false);
      toast.success('Welcome to Aayo Mechanic!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Full Name', field: 'name', type: 'text', placeholder: 'Hari Bahadur' },
    { label: 'Email', field: 'email', type: 'email', placeholder: 'you@example.com' },
    { label: 'Phone', field: 'phone', type: 'tel', placeholder: '9800000000' },
    { label: 'Password', field: 'password', type: 'password', placeholder: 'Min. 8 characters' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="w-20 h-20 object-contain mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white">Create Account</h1>
          <p className="text-gray-500 text-sm mt-1">Join आयो MECHANIC as a customer</p>
        </div>

        <div className="bg-[#111] border border-[#222] rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-400 block mb-1.5">{label}</label>
                <input type={type} required value={form[field]} onChange={set(field)} placeholder={placeholder}
                  className="input-dark" />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition disabled:opacity-50 mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-red-500 font-medium hover:text-red-400">Login</Link>
        </p>
        <p className="text-center text-sm text-gray-600 mt-2">
          Are you a mechanic?{' '}
          <Link to="/register-mechanic" className="text-red-500 font-medium hover:text-red-400">Register here</Link>
        </p>
      </div>
    </div>
  );
}
