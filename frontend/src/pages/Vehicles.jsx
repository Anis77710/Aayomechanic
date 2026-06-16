import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Car, Plus, Pencil, Trash2, X, Check } from 'lucide-react';

const emptyForm = { vehicleType: 'bike', brand: '', model: '', registrationNumber: '', year: '' };

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const fetchVehicles = () => api.get('/vehicles').then(({ data }) => setVehicles(data.vehicles));
  useEffect(() => { fetchVehicles(); }, []);

  const set = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  const openAdd = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (v) => { setForm({ ...v }); setEditId(v._id); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) { await api.put(`/vehicles/${editId}`, form); toast.success('Vehicle updated'); }
      else { await api.post('/vehicles', form); toast.success('Vehicle added'); }
      setShowForm(false);
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return;
    try { await api.delete(`/vehicles/${id}`); toast.success('Vehicle deleted'); fetchVehicles(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-white">My Vehicles</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition">
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-[#111] border border-[#222] rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white">{editId ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
            <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500 hover:text-white" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Type</label>
              <select value={form.vehicleType} onChange={set('vehicleType')} className="select-dark">
                <option value="bike">Bike</option>
                <option value="scooter">Scooter</option>
                <option value="motorcycle">Motorcycle</option>
              </select>
            </div>
            {[
              { label: 'Brand', field: 'brand', placeholder: 'Honda' },
              { label: 'Model', field: 'model', placeholder: 'Shine' },
              { label: 'Registration No.', field: 'registrationNumber', placeholder: 'BA 88 PA 1234' },
            ].map(({ label, field, placeholder }) => (
              <div key={field}>
                <label className="text-sm font-medium text-gray-400 block mb-1.5">{label}</label>
                <input type="text" required value={form[field]} onChange={set(field)} placeholder={placeholder} className="input-dark" />
              </div>
            ))}
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Year</label>
              <input type="number" required min={1980} max={currentYear} value={form.year} onChange={set('year')} placeholder={String(currentYear)} className="input-dark" />
            </div>
            <div className="sm:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-white border border-[#333] rounded-xl transition">Cancel</button>
              <button type="submit" disabled={loading} className="flex items-center gap-2 bg-red-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50">
                <Check className="w-4 h-4" /> {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vehicle List */}
      {vehicles.length === 0 ? (
        <div className="bg-[#111] border border-dashed border-[#333] rounded-2xl p-12 text-center">
          <Car className="w-12 h-12 mx-auto mb-3 text-gray-600" />
          <p className="font-medium text-gray-400">No vehicles yet</p>
          <p className="text-sm mt-1 text-gray-600">Add your bike or scooter to start booking services</p>
        </div>
      ) : (
        <div className="space-y-3">
          {vehicles.map((v) => (
            <div key={v._id} className="bg-[#111] border border-[#222] rounded-2xl p-4 flex items-center justify-between hover:border-[#333] transition">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-red-600/10 border border-red-600/20 rounded-xl flex items-center justify-center">
                  <Car className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <div className="font-medium text-white">{v.brand} {v.model} ({v.year})</div>
                  <div className="text-sm text-gray-500">{v.registrationNumber} · {v.vehicleType}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(v)} className="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(v._id)} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
