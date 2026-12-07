import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../components/AppShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('gobidhan.sharan@gmail.com');
  const [sent, setSent] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex items-center justify-center gap-3">
          <BrandLogo size={42} />
          <div className="leading-tight">
            <div className="text-base font-bold text-slate-900">CrusherOps</div>
            <div className="text-xs text-slate-500">Management System</div>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Reset password</h2>
        <p className="mt-1 text-sm text-slate-500">Enter your email to receive password reset instructions.</p>
        {sent ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Reset link dispatched
            </div>
            <p className="mt-1">Check {email} for instructions, or return to login with demo password `admin123`.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              className="h-11 w-full rounded-xl bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Send Reset Link
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">
          <Link to="/login" className="font-semibold text-slate-900 hover:underline">
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
