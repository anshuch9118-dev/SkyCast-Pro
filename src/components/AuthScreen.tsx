import React, { useState } from 'react';
import { LogIn, UserPlus, Key, User as UserIcon, AlertCircle, CheckCircle } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (token: string, user: { id: string; username: string }) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Frontend validations
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      if (!isLogin) {
        setSuccess('Account created successfully! Logging you in...');
        setTimeout(() => {
          onAuthSuccess(data.token, data.user);
        }, 1200);
      } else {
        onAuthSuccess(data.token, data.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto my-12 bg-dark-surface rounded-xl border border-dark-border shadow-2xl overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="p-6 bg-dark-active/50 border-b border-dark-border text-center">
        <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2">
          {isLogin ? <LogIn size={22} className="text-dark-blue" /> : <UserPlus size={22} className="text-dark-blue" />}
          {isLogin ? 'Welcome Back' : 'Create Weather Account'}
        </h2>
        <p className="text-xs text-dark-muted mt-1.5 leading-relaxed">
          {isLogin 
            ? 'Sign in to save search history, track favorite locations, and sync preferences.' 
            : 'Get started and access persistent dashboard settings and history tracking.'}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-950/20 border border-rose-900/30 text-rose-400 text-xs animate-shake">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 text-xs">
            <CheckCircle size={16} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Username */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-dark-muted flex items-center gap-1.5">
            <UserIcon size={14} /> Username
          </label>
          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              disabled={isLoading}
              className="w-full text-sm px-4 py-2.5 bg-dark-active border border-dark-border rounded-lg focus:outline-none focus:ring-1 focus:ring-dark-blue/30 focus:border-dark-blue transition-all text-white placeholder-dark-muted font-medium"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-dark-muted flex items-center gap-1.5">
            <Key size={14} /> Password
          </label>
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (min 6 chars)"
              required
              disabled={isLoading}
              className="w-full text-sm px-4 py-2.5 bg-dark-active border border-dark-border rounded-lg focus:outline-none focus:ring-1 focus:ring-dark-blue/30 focus:border-dark-blue transition-all text-white placeholder-dark-muted font-medium"
            />
          </div>
        </div>

        {/* Confirm Password (only signup) */}
        {!isLogin && (
          <div className="space-y-1 animate-fade-in">
            <label className="text-xs font-semibold text-dark-muted flex items-center gap-1.5">
              <Key size={14} /> Confirm Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
                disabled={isLoading}
                className="w-full text-sm px-4 py-2.5 bg-dark-active border border-dark-border rounded-lg focus:outline-none focus:ring-1 focus:ring-dark-blue/30 focus:border-dark-blue transition-all text-white placeholder-dark-muted font-medium"
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 px-4 bg-dark-accent hover:bg-dark-accent/90 text-white font-bold rounded-lg text-sm transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : isLogin ? (
            'Log In'
          ) : (
            'Register'
          )}
        </button>

        {/* Toggle Account Type */}
        <div className="text-center pt-3 border-t border-dark-border text-xs">
          <span className="text-dark-muted">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </span>{' '}
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="font-bold text-dark-blue hover:text-dark-blue/80 focus:outline-none cursor-pointer"
          >
            {isLogin ? 'Sign Up' : 'Log In'}
          </button>
        </div>
      </form>
    </div>
  );
}
