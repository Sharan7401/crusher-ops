import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Shield, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/AppShell';

const ROLE_DETAILS = {
  Admin: {
    description: 'Full system access — all modules, approvals, settings & reports',
    pills: ['All Areas', 'Approvals', 'User Management', 'Settings', 'Reports', 'All Data'],
  },
  Manager: {
    description: 'Operational & commercial access — sales, purchases, stocks, reports & gate',
    pills: ['Sales', 'Purchases', 'Expenses', 'Stocks', 'Reports', 'Operations'],
  },
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<'Admin' | 'Manager'>('Admin');
  const [email, setEmail] = useState('gobidhan.sharan@gmail.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password, selectedRole);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const info = ROLE_DETAILS[selectedRole];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[440px]">
        {/* Brand Header */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <BrandLogo size={42} />
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-slate-900">CrusherOps</div>
            <div className="text-xs text-slate-500">Management System</div>
          </div>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h2>
        <p className="mt-1 text-sm text-slate-500">Select your role and log in to your account</p>

        {/* Role Selector */}
        <div className="mt-6">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">LOGIN AS</div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole('Admin')}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3.5 text-sm font-semibold transition ${
                selectedRole === 'Admin'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('Manager')}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3.5 text-sm font-semibold transition ${
                selectedRole === 'Manager'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Users className={`h-4 w-4 ${selectedRole === 'Manager' ? 'text-white' : 'text-blue-600'}`} />
              <span>Manager</span>
            </button>
          </div>
        </div>

        {/* Role Summary Panel */}
        <div className="mt-3.5 rounded-xl bg-slate-900 p-4 text-white">
          <p className="text-xs font-medium text-slate-200">{info.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {info.pills.map((pill) => (
              <span
                key={pill}
                className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-100"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        {/* Demo Callout Banner */}
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5">
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
              DEMO
            </span>
            <span className="text-xs font-bold text-amber-950">Login &amp; Switch Role</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
            Enter your password and click Continue to log in and preview the selected role&apos;s dashboard.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-slate-700 hover:underline">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 outline-none focus:border-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
          >
            <span>{submitting ? 'Signing in…' : `Continue as ${selectedRole}`}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-slate-900 hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
