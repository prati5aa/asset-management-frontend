import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name || user.email}`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard', {
        replace: true,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#22d3ee15,_transparent_55%)]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-cyan text-xs font-mono tracking-[0.35em] uppercase mb-2">
            Corporate Portal
          </p>
          <h1 className="font-display font-extrabold text-3xl tracking-tight text-text-1">
            Asset Management
          </h1>
          <p className="text-text-2 text-sm mt-2">
            Sign in to access your workspace
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-navy-2 p-8 shadow-2xl shadow-black/40">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block mb-1.5 text-xs font-mono tracking-widest text-text-2 uppercase"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-navy-3 px-3 py-2.5 text-sm
                           text-text-1 placeholder-text-3 outline-none transition-colors
                           focus:border-cyan"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block mb-1.5 text-xs font-mono tracking-widest text-text-2 uppercase"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-navy-3 px-3 py-2.5 text-sm
                           text-text-1 placeholder-text-3 outline-none transition-colors
                           focus:border-cyan"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cyan py-2.5 text-sm font-mono font-semibold
                         text-navy transition-colors hover:bg-cyan-2 disabled:opacity-50
                         disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-2">
            Need an account?{' '}
            <Link to="/register" className="text-cyan hover:text-cyan-2 transition-colors">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
