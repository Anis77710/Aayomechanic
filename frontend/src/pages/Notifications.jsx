import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () =>
    api.get('/notifications').then(({ data }) => setNotifications(data.notifications));

  useEffect(() => { fetchNotifications().finally(() => setLoading(false)); }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    } catch { /* non-fatal */ }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All marked as read');
    } catch { /* non-fatal */ }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">Notifications</h1>
          {unreadCount > 0 && <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-400 transition">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-[#111] border border-dashed border-[#333] rounded-2xl p-12 text-center">
          <Bell className="w-12 h-12 mx-auto mb-3 text-gray-700" />
          <p className="font-medium text-gray-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n._id} onClick={() => !n.read && markRead(n._id)}
              className={`rounded-2xl p-4 cursor-pointer transition border ${n.read ? 'bg-[#0d0d0d] border-[#1a1a1a] opacity-60' : 'bg-[#111] border-red-600/20 hover:border-red-600/40'}`}>
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.read ? 'bg-gray-700' : 'bg-red-500'}`} />
                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-sm ${n.read ? 'text-gray-500' : 'text-white'}`}>{n.title}</div>
                  <div className="text-sm text-gray-500 mt-0.5">{n.message}</div>
                  <div className="text-xs text-gray-700 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
