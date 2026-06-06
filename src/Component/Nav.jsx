import { Link, useNavigate } from 'react-router-dom';

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

const Nav = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = getUser();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <nav className="bg-slate-950 text-slate-100 px-5 py-4 flex items-center justify-between">
      <Link to="/" className="font-bold text-lg">
        Asset Manager
      </Link>

      {token && user ? (
        <div className="flex items-center gap-3">
          <span className="text-sm">{user.name || user.email}</span>
          <span className="text-xs px-2 py-1 rounded bg-slate-800 border border-slate-700">
            {user.role || 'user'}
          </span>
          <button
            onClick={handleLogout}
            className="px-3 py-1 text-sm bg-red-600 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm hover:underline">
            Login
          </Link>
          <Link to="/register" className="text-sm hover:underline">
            Register
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Nav;
