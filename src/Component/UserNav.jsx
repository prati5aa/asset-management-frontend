import { useAuth } from '../context/AuthContext';
import { logoutApi } from '../api/authApi';
import toast from 'react-hot-toast';

const UserNav = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logoutApi();
    } finally {
      logout();
      toast.success('Logged out successfully');
    }
  };

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-8 h-14
                    bg-navy-2 border-b border-border">
      <span className="font-display font-extrabold text-lg tracking-tight">
        BISKIRAN<span className="text-cyan">.</span>
      </span>

      <div className="flex items-center gap-4">
        <span className="text-text-2 text-xs font-mono">{user?.name}</span>
        <span className={`text-xs px-3 py-1 rounded-full border font-mono tracking-widest
          ${user?.role === 'admin'
            ? 'bg-cyan/10 text-cyan border-cyan/25'
            : 'bg-green/10 text-green border-green/25'}`}>
          {user?.role?.toUpperCase()}
        </span>
        <button
          onClick={handleLogout}
          className="text-xs text-text-3 hover:text-red transition-colors font-mono
                     px-3 py-1 rounded border border-border hover:border-red/40">
          LOGOUT
        </button>
      </div>
    </nav>
  );
};

export default UserNav;