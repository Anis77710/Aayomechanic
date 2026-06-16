import { Link } from 'react-router-dom';
import { MapPin, Clock, Shield, Star, Zap, Wrench, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../api/axios';

const features = [
  { icon: MapPin, title: 'Find Nearby Mechanics', desc: 'Locate verified mechanics in Kathmandu Valley instantly.' },
  { icon: Clock, title: 'Quick Booking', desc: 'Book a service in minutes — choose date, time, and location.' },
  { icon: Shield, title: 'Verified Professionals', desc: 'All mechanics are background-checked and verified by our team.' },
  { icon: Star, title: 'Ratings & Reviews', desc: 'Read real reviews from customers before you book.' },
  { icon: Zap, title: 'Emergency Assistance', desc: 'Broken down? Get the nearest mechanic dispatched immediately.' },
  { icon: Wrench, title: 'All Vehicle Services', desc: 'Oil change, brakes, battery, chain, and general servicing.' },
];

const services = [
  { name: 'Oil Change', price: 'NPR 1,000', icon: '🛢️' },
  { name: 'Brake Service', price: 'NPR 800', icon: '⚙️' },
  { name: 'Chain Adjustment', price: 'NPR 400', icon: '🔗' },
  { name: 'Battery Replacement', price: 'NPR 1,500', icon: '🔋' },
  { name: 'General Servicing', price: 'NPR 2,500', icon: '🔧' },
  { name: 'Emergency Assistance', price: 'NPR 2,000', icon: '🚨' },
];

export default function Home() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    api.get('/blog?limit=3').then(({ data }) => setBlogs(data.posts || [])).catch(() => {});
  }, []);

  return (
    <div className="bg-[#0a0a0a]">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'radial-gradient(circle at 1px 1px, #dc2626 1px, transparent 0)', backgroundSize: '40px 40px'}} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0a]/50 to-[#0a0a0a]" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-red-600/10 border border-red-600/30 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-400 text-sm font-medium">Kathmandu Valley&apos;s #1 Mechanic Platform</span>
          </div>
          
          <div className="flex items-center justify-center gap-4 mb-6">
            <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="w-24 h-24 object-contain drop-shadow-2xl" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <span className="text-white">आयो </span>
            <span className="text-red-600">MECHANIC</span>
          </h1>
          <p className="text-xl text-gray-400 mb-4">Vehicle servicing, simplified.</p>
          <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
            Book trusted mechanics for your bike or scooter anywhere in Kathmandu Valley. Fast, reliable, verified.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link to={user.role === 'admin' ? '/admin' : user.role === 'mechanic' ? '/mechanic/dashboard' : '/dashboard'}
                className="inline-flex items-center gap-2 bg-red-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-red-700 transition text-lg">
                Go to Dashboard <ChevronRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link to="/register" className="inline-flex items-center gap-2 bg-red-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-red-700 transition text-lg">
                  Book a Mechanic <ChevronRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="inline-flex items-center gap-2 border border-[#333] text-gray-300 font-semibold px-8 py-4 rounded-xl hover:border-red-600 hover:text-white transition text-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 max-w-lg mx-auto">
            {[['1000+', 'Happy Customers'], ['30+', 'Partner Workshops'], ['500+', 'Monthly Bookings']].map(([num, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-black text-red-500">{num}</div>
                <div className="text-gray-500 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 px-4 bg-[#0d0d0d]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">Our <span className="text-red-600">Services</span></h2>
            <p className="text-gray-500">Professional vehicle care at your doorstep</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {services.map(({ name, price, icon }) => (
              <div key={name} className="bg-[#111] border border-[#222] rounded-2xl p-5 hover:border-red-600/50 hover:bg-[#161616] transition group">
                <div className="text-3xl mb-3">{icon}</div>
                <div className="font-semibold text-white group-hover:text-red-400 transition">{name}</div>
                <div className="text-red-500 text-sm font-bold mt-1">{price}</div>
              </div>
            ))}
          </div>
          {!user && (
            <div className="text-center mt-10">
              <Link to="/register" className="inline-flex items-center gap-2 bg-red-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-red-700 transition">
                Book Now <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">Why <span className="text-red-600">Aayo Mechanic?</span></h2>
            <p className="text-gray-500">Built for vehicle owners in Nepal</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#111] border border-[#222] rounded-2xl p-6 hover:border-red-600/30 transition group">
                <div className="w-12 h-12 bg-red-600/10 border border-red-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition">
                  <Icon className="w-6 h-6 text-red-500" />
                </div>
                <h3 className="text-white font-bold mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Blog Posts */}
      {blogs.length > 0 && (
        <section className="py-20 px-4 bg-[#0d0d0d]">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-black text-white mb-2">Latest <span className="text-red-600">News</span></h2>
                <p className="text-gray-500">Automobile tips & updates from our experts</p>
              </div>
              <Link to="/blog" className="text-red-500 text-sm hover:text-red-400 flex items-center gap-1">View all <ChevronRight className="w-4 h-4" /></Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((post) => (
                <Link key={post._id} to={`/blog/${post._id}`} className="bg-[#111] border border-[#222] rounded-2xl overflow-hidden hover:border-red-600/30 transition group">
                  {post.coverImage && <img src={post.coverImage} alt={post.title} className="w-full h-48 object-cover group-hover:scale-105 transition duration-300" />}
                  {!post.coverImage && <div className="w-full h-48 bg-[#1a1a1a] flex items-center justify-center text-4xl">🔧</div>}
                  <div className="p-5">
                    <div className="text-xs text-red-500 font-medium mb-2">{post.category || 'Tips & Tricks'}</div>
                    <h3 className="text-white font-bold mb-2 group-hover:text-red-400 transition line-clamp-2">{post.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2">{post.excerpt}</p>
                    <div className="text-xs text-gray-600 mt-3">{new Date(post.createdAt).toLocaleDateString()}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mechanic CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-red-900/30 to-[#111] border border-red-900/30 rounded-3xl p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'radial-gradient(circle at 1px 1px, #dc2626 1px, transparent 0)', backgroundSize: '30px 30px'}} />
            <div className="relative z-10">
              <div className="text-5xl mb-4">🔧</div>
              <h2 className="text-3xl font-black text-white mb-4">Are you a <span className="text-red-500">Mechanic?</span></h2>
              <p className="text-gray-400 mb-8 max-w-lg mx-auto">Join our growing network of verified mechanics and start receiving bookings from customers across Kathmandu Valley.</p>
              <Link to="/register-mechanic" className="inline-flex items-center gap-2 bg-red-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-red-700 transition">
                Join as Mechanic <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0d0d0d] border-t border-[#222] py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/aayomechaniclogo.png" alt="Aayo Mechanic" className="h-10 w-10 object-contain" />
              <div>
                <div className="font-black text-white">आयो <span className="text-red-600">MECHANIC</span></div>
                <div className="text-gray-600 text-xs">Kathmandu, Nepal</div>
              </div>
            </div>
            <div className="flex gap-6 text-sm text-gray-500">
              <Link to="/blog" className="hover:text-red-500 transition">Blog</Link>
              <Link to="/register-mechanic" className="hover:text-red-500 transition">Join as Mechanic</Link>
              <Link to="/login" className="hover:text-red-500 transition">Login</Link>
            </div>
            <div className="text-gray-600 text-sm">© 2025 Aayo Mechanic. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
