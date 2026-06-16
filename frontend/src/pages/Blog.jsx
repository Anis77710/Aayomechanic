import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search } from 'lucide-react';

const CATEGORIES = ['All', 'Tips & Tricks', 'Maintenance', 'News', 'Reviews', 'Emergency Guide', 'General'];

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (search) params.set('search', search);
      const { data } = await api.get(`/blog?${params}`);
      setPosts(data.posts);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e) => { e.preventDefault(); fetchPosts(); };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-white mb-3">Automobile <span className="text-red-600">Blog</span></h1>
        <p className="text-gray-500">Tips, maintenance guides, and news from Nepal&apos;s vehicle community</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8 max-w-xl mx-auto">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles..."
              className="w-full bg-[#111] border border-[#222] rounded-xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 placeholder-gray-600" />
          </div>
          <button type="submit" className="bg-red-600 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-red-700 transition">Search</button>
        </div>
      </form>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-8">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition ${category === c ? 'bg-red-600 text-white' : 'bg-[#111] border border-[#222] text-gray-400 hover:border-red-600/50 hover:text-white'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Posts grid */}
      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-gray-600">
          <div className="text-5xl mb-4">📰</div>
          <p className="font-medium text-gray-500">No posts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map(post => (
            <Link key={post._id} to={`/blog/${post._id}`} className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden hover:border-red-600/30 transition group flex flex-col">
              {post.coverImage ? (
                <img src={post.coverImage} alt={post.title} className="w-full h-48 object-cover group-hover:scale-105 transition duration-500" />
              ) : (
                <div className="w-full h-48 bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] flex items-center justify-center text-5xl">🔧</div>
              )}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs bg-red-600/10 text-red-500 border border-red-600/20 px-2 py-0.5 rounded-full">{post.category}</span>
                  <span className="text-xs text-gray-600">{post.views} views</span>
                </div>
                <h3 className="text-white font-bold mb-2 group-hover:text-red-400 transition line-clamp-2 flex-1">{post.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>By {post.authorName}</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
