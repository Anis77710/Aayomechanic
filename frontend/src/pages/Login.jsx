import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [isMechanic, setIsMechanic] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password, isMechanic);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'mechanic') navigate('/mechanic/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="w-20 h-20 object-contain mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your आयो MECHANIC account</p>
        </div>

        <div className="bg-[#111] border border-[#222] rounded-2xl p-8">
          {/* Role toggle */}
          <div className="flex bg-[#0a0a0a] rounded-xl p-1 mb-6 border border-[#222]">
            {['Customer', 'Mechanic'].map((role, i) => (
              <button key={role} type="button" onClick={() => setIsMechanic(i === 1)}
                className={`flex-1 py-2 text-sm rounded-lg font-medium transition ${(i === 1) === isMechanic ? 'bg-red-600 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}>
                {role}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-dark"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Password</label>
              <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-dark"
                placeholder="••••••••" />
            </div>
            <div className="text-right">
              <Link to="/forgot-password" className="text-xs text-red-500 hover:text-red-400">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition disabled:opacity-50 mt-2">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-red-500 font-medium hover:text-red-400">Register</Link>
        </p>
      </div>
    </div>
  );
}
