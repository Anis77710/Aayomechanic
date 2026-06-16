import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error('Passwords do not match');
    if (password.length < 8) return toast.error('Password must be at least 8 characters');
    setLoading(true);
    try {
      await api.put(`/auth/reset-password/${token}`, { password });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="w-20 h-20 object-contain mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white">Reset Password</h1>
          <p className="text-gray-500 text-sm mt-1">Enter your new password below</p>
        </div>

        <div className="bg-[#111] border border-[#222] rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-dark">New Password</label>
              <input type="password" required value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters" className="input-dark" />
            </div>
            <div>
              <label className="label-dark">Confirm Password</label>
              <input type="password" required value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password" className="input-dark" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition disabled:opacity-50">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
            <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-red-500 transition">
              Back to Login
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}
