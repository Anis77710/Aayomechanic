import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Eye, X, Check, Image } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORIES = ['Tips & Tricks', 'Maintenance', 'News', 'Reviews', 'Emergency Guide', 'General'];

const emptyForm = { title: '', excerpt: '', content: '', category: 'General', tags: '', published: true };

export default function BlogManage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchPosts = () => api.get('/blog?limit=50').then(({ data }) => setPosts(data.posts)).finally(() => setLoading(false));
  useEffect(() => { fetchPosts(); }, []);

  const set = f => e => setForm({ ...form, [f]: e.target.value });

  const openAdd = () => { setForm(emptyForm); setEditId(null); setCoverFile(null); setCoverPreview(''); setShowForm(true); };
  const openEdit = (p) => {
    setForm({ title: p.title, excerpt: p.excerpt, content: p.content || '', category: p.category, tags: p.tags?.join(', ') || '', published: p.published });
    setCoverPreview(p.coverImage || '');
    setCoverFile(null);
    setEditId(p._id);
    setShowForm(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setCoverFile(file); setCoverPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);

      if (editId) {
        await api.put(`/blog/${editId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Post updated');
      } else {
        await api.post('/blog', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Post published');
      }
      setShowForm(false);
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete(`/blog/${id}`);
      toast.success('Deleted');
      fetchPosts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-white">Blog <span className="text-red-600">Management</span></h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-[#111] border border-[#222] rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white">{editId ? 'Edit Post' : 'New Post'}</h2>
            <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500 hover:text-white" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Cover image */}
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-1.5">Cover Image</label>
              <div className="flex items-start gap-4">
                {coverPreview && <img src={coverPreview} alt="preview" className="w-32 h-20 object-cover rounded-xl" />}
                <label className="flex items-center gap-2 border border-[#333] rounded-xl px-4 py-2.5 text-sm text-gray-400 hover:border-red-600 cursor-pointer transition">
                  <Image className="w-4 h-4" /> {coverFile ? coverFile.name : 'Choose image'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-400 block mb-1.5">Title *</label>
                <input required value={form.title} onChange={set('title')} placeholder="Article title"
                  className="input-dark" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-400 block mb-1.5">Excerpt *</label>
                <input required value={form.excerpt} onChange={set('excerpt')} placeholder="Short description (shown in listing)"
                  className="input-dark" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400 block mb-1.5">Category</label>
                <select value={form.category} onChange={set('category')}
                  className="select-dark">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-400 block mb-1.5">Tags (comma separated)</label>
                <input value={form.tags} onChange={set('tags')} placeholder="oil change, honda, maintenance"
                  className="input-dark" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-400 block mb-1.5">Content *</label>
                <textarea required value={form.content} onChange={set('content')} rows={10} placeholder="Write your article content here..."
                  className="textarea-dark" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                <input type="checkbox" checked={form.published} onChange={e => setForm({...form, published: e.target.checked})}
                  className="w-4 h-4 accent-red-600" />
                Publish immediately
              </label>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-white border border-[#333] rounded-xl hover:border-gray-500 transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition">
                  <Check className="w-4 h-4" /> {saving ? 'Saving...' : editId ? 'Update' : 'Publish'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Posts list */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-gray-600">
          <p className="text-lg font-medium text-gray-500 mb-2">No posts yet</p>
          <p className="text-sm">Create your first blog post above</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map(p => (
            <div key={p._id} className="bg-[#111] border border-[#222] rounded-2xl p-4 flex items-center gap-4">
              {p.coverImage ? (
                <img src={p.coverImage} alt={p.title} className="w-16 h-12 object-cover rounded-xl flex-shrink-0" />
              ) : (
                <div className="w-16 h-12 bg-[#1a1a1a] rounded-xl flex items-center justify-center text-xl flex-shrink-0">🔧</div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-white truncate">{p.title}</div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-red-500">{p.category}</span>
                  <span className="text-xs text-gray-600">{new Date(p.createdAt).toLocaleDateString()}</span>
                  <span className="text-xs text-gray-600 flex items-center gap-1"><Eye className="w-3 h-3" />{p.views}</span>
                  {!p.published && <span className="text-xs bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded-full">Draft</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to={`/blog/${p._id}`} target="_blank" className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition"><Eye className="w-4 h-4" /></Link>
                <button onClick={() => openEdit(p)} className="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(p._id)} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
