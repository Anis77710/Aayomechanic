import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, Eye, Calendar, User, Tag } from 'lucide-react';

export default function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/blog/${id}`).then(({ data }) => setPost(data.post)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!post) return (
    <div className="text-center py-20 text-gray-500">Post not found</div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/blog" className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-8 transition">
        <ArrowLeft className="w-4 h-4" /> Back to Blog
      </Link>

      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="w-full h-64 md:h-96 object-cover rounded-2xl mb-8" />
      )}

      <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-500">
        <span className="bg-red-600/10 text-red-500 border border-red-600/20 px-3 py-1 rounded-full text-xs font-medium">{post.category}</span>
        <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{post.authorName}</span>
        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{new Date(post.createdAt).toLocaleDateString()}</span>
        <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" />{post.views} views</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-black text-white mb-6 leading-tight">{post.title}</h1>
      <p className="text-gray-400 text-lg mb-8 leading-relaxed border-l-4 border-red-600 pl-4 italic">{post.excerpt}</p>

      {/* Content */}
      <div
        className="prose prose-invert prose-red max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap"
        dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }}
      />

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-[#222]">
          {post.tags.map(tag => (
            <span key={tag} className="flex items-center gap-1 bg-[#1a1a1a] border border-[#333] text-gray-400 text-xs px-3 py-1 rounded-full">
              <Tag className="w-3 h-3" />#{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
