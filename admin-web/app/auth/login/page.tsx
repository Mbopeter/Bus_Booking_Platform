'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Globe, ArrowRight, Shield, Bus, BarChart3 } from 'lucide-react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Button, Input } from '@/components/ui';
import toast from 'react-hot-toast';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid credentials. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="login-email"
        label="Email Address"
        type="email"
        placeholder="admin@busconnect.com"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        icon={<Mail size={14} />}
        error={errors.email}
        autoComplete="email"
      />
      <Input
        id="login-password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        placeholder="Enter your password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        icon={<Lock size={14} />}
        error={errors.password}
        autoComplete="current-password"
        iconRight={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        }
      />
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="w-3.5 h-3.5 rounded border-[var(--bg-border)] accent-indigo-600" />
          <span className="text-xs text-[var(--text-muted)]">Remember me</span>
        </label>
        <Link href="/auth/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
          Forgot password?
        </Link>
      </div>
      <Button
        type="submit"
        loading={loading}
        className="w-full mt-2"
        size="lg"
        icon={<ArrowRight size={15} />}
        iconPosition="right"
      >
        Sign In to Dashboard
      </Button>
    </form>
  );
}

const features = [
  { icon: Shield, title: 'Secure & Isolated', desc: 'Company data is strictly isolated. Each admin sees only their data.' },
  { icon: Bus, title: 'Multi-Company', desc: 'Manage Nso Boys, Vatican Express, Moghamo Express & more.' },
  { icon: BarChart3, title: 'Real-time Analytics', desc: 'Live booking stats, revenue tracking, and passenger reports.' },
];

export default function LoginPage() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex">
        {/* Left: Branding Panel */}
        <div className="hidden lg:flex lg:w-1/2 bg-[var(--bg-secondary)] flex-col justify-between p-12 relative overflow-hidden">
          {/* Background glow */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Globe size={20} className="text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-[var(--text-primary)]">BusConnect</p>
                <p className="text-xs text-indigo-400">Admin Platform</p>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-[var(--text-primary)] leading-tight mb-4">
              Enterprise Transport
              <span className="block gradient-text">Management System</span>
            </h2>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-12 max-w-sm">
              The centralized platform powering Cameroon&apos;s leading transport companies. Manage buses, routes, and real-time bookings from one secure dashboard.
            </p>

            <div className="space-y-5">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon size={16} className="text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transport Companies Showcase */}
          <div className="relative z-10">
            <p className="text-xs text-[var(--text-muted)] mb-3 uppercase tracking-wider font-semibold">Trusted by transport companies</p>
            <div className="flex flex-wrap gap-2">
              {['Nso Boys', 'Vatican Express', 'Moghamo Express', 'General Express', 'Amour Mezam'].map((company) => (
                <span
                  key={company}
                  className="px-3 py-1.5 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-full text-xs text-[var(--text-secondary)] font-medium"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Login Form */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-[var(--bg-primary)]">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="flex items-center gap-3 mb-8 lg:hidden">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Globe size={18} className="text-white" />
              </div>
              <div>
                <p className="text-base font-bold text-[var(--text-primary)]">BusConnect</p>
                <p className="text-xs text-indigo-400">Admin Platform</p>
              </div>
            </div>

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Welcome back</h1>
              <p className="text-sm text-[var(--text-muted)] mt-1.5">Sign in to your admin dashboard</p>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-2xl p-8 shadow-xl">
              <LoginForm />
            </div>

            {/* Role Info */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="p-3 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-5 rounded bg-amber-500/20 flex items-center justify-center">
                    <Shield size={10} className="text-amber-400" />
                  </div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase">Super Admin</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">Full platform control & all companies</p>
              </div>
              <div className="p-3 bg-[var(--bg-card)] border border-[var(--bg-border)] rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center">
                    <Shield size={10} className="text-indigo-400" />
                  </div>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase">Company Admin</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">Your company data only</p>
              </div>
            </div>

            <p className="text-center text-xs text-[var(--text-muted)] mt-6">
              © 2025 BusConnect Platform · All rights reserved
            </p>
          </div>
        </div>
      </div>
    </AuthProvider>
  );
}
