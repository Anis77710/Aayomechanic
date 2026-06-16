import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ShieldCheck, Star } from 'lucide-react';

export default function AdminMechanics() {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);
  const [filter, setFilter] = useState('All');

  const fetchMechanics = () =>
    api.get('/admin/mechanics').then(({ data }) => setMechanics(data.mechanics));

  useEffect(() => { fetchMechanics().finally(() => setLoading(false)); }, []);

  const verify = async (id) => {
    setVerifying(id);
    try {
      await api.put(`/admin/mechanics/${id}/verify`);
      toast.success('Mechanic verified!');
      fetchMechanics();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setVerifying(null); }
  };

  const filtered = filter === 'All' ? mechanics
    : filter === 'Verified' ? mechanics.filter((m) => m.verified)
    : mechanics.filter((m) => !m.verified);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black text-white">Mechanics</h1>
        <div className="flex gap-2">
          {['All', 'Unverified', 'Verified'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${filter === f ? 'bg-red-600 text-white' : 'bg-[#111] border border-[#222] text-gray-400 hover:border-[#444] hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-600 text-center py-12">No mechanics found</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div key={m._id} className="bg-[#111] border border-[#222] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 hover:border-[#333] transition">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-white">{m.name}</span>
                  {m.verified && <ShieldCheck className="w-4 h-4 text-green-500" />}
                </div>
                <div className="text-sm text-gray-400">{m.workshopName} · {m.phone}</div>
                <div className="text-sm text-gray-600">{m.email} · {m.experience} yrs experience</div>
                <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                  <Star className="w-4 h-4 text-yellow-400" fill="#facc15" />
                  <span>{m.averageRating || 0}</span>
                  <span className="text-gray-600">({m.reviewCount || 0} reviews)</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${m.verified ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                  {m.verified ? 'Verified' : 'Pending'}
                </span>
                {!m.verified && (
                  <button onClick={() => verify(m._id)} disabled={verifying === m._id}
                    className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-green-700 disabled:opacity-50 transition">
                    {verifying === m._id ? 'Verifying...' : 'Verify'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
