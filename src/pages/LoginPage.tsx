import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Cloud, Lock, Mail, Eye, EyeOff, ShieldCheck, Factory, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, loginAsGuest } = useAuth();
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Login failed.');
      notify('error', result.error || 'Login failed.');
    } else {
      notify('success', 'Welcome to Roopam Steels Inventory System.');
    }
  };

  const handleGuest = async () => {
    setGuestLoading(true);
    await loginAsGuest();
    setGuestLoading(false);
    notify('info', 'Logged in as Guest. Read-only access enabled.');
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Left brand panel */}
      <div className="lg:w-[45%] bg-navy-950 text-white relative overflow-hidden flex flex-col justify-between p-8 lg:p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-accent-500 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-navy-400 blur-3xl" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-accent-500 flex items-center justify-center shadow-lg">
            <Factory className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">ROOPAM STEELS</h1>
            <p className="text-xs text-navy-300">Cloud Inventory Management System</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-4">
            Cloud Migration &amp; Real-Time Inventory Tracking
          </h2>
          <p className="text-navy-300 text-sm leading-relaxed mb-8">
            A cloud-based inventory management prototype developed during a 15-day
            Microsoft Azure internship. Centralized stock visibility, real-time
            updates, and Azure deployment readiness.
          </p>

          <div className="space-y-3">
            {[
              'Real-time stock tracking with automatic updates',
              'Role-based access: Admin, Staff & Guest',
              'Azure App Service & Azure SQL deployment ready',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-navy-200">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-navy-400">
          <ShieldCheck className="h-4 w-4" />
          <span>Basic application-level security controls implemented</span>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md animate-slide-up">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Sign In</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your credentials to access the dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@demo.com"
                  className="input-field pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 animate-fade-in">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-slate-50 px-3 text-slate-400">or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGuest}
              disabled={guestLoading}
              className="btn-secondary w-full"
            >
              {guestLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Cloud className="h-4 w-4" />
              )}
              Continue as Guest
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-8 p-4 rounded-lg bg-navy-50 border border-navy-100">
            <p className="text-xs font-semibold text-navy-700 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Demo Credentials — Click to fill
            </p>
            <div className="grid grid-cols-1 gap-2">
              {[
                { label: 'Admin', email: 'admin@demo.com', pass: 'admin123', role: 'Full access' },
                { label: 'Staff', email: 'staff@demo.com', pass: 'staff123', role: 'Stock operations' },
                { label: 'Guest', email: 'guest@demo.com', pass: 'guest123', role: 'Read-only' },
              ].map((d) => (
                <button
                  key={d.email}
                  onClick={() => fillDemo(d.email, d.pass)}
                  className="flex items-center justify-between px-3 py-2 rounded-md bg-white border border-slate-200 hover:border-navy-400 hover:shadow-sm transition-all text-left"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-700">{d.label}</span>
                    <span className="text-xs text-slate-400 ml-2">{d.role}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{d.email}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Demo Environment — Sample Inventory Data
          </p>
        </div>
      </div>
    </div>
  );
}
