import React, { useState, useEffect } from 'react';
import LanguageSwitch from '../../libs/components/common/LanguageSwitch';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { adminLogInWithEmail, isLoggedIn, isAdminPortalRole } from '../../libs/auth';
import { tr } from '../../libs/i18n';

function AdminLoginPasswordField({ formData, handleInputChange }: Record<'formData' | 'handleInputChange', any>) {
  return (
    <div>
      <label htmlFor="userEmail" className="block text-sm font-semibold text-slate-700 mb-2">
        {tr('Email')}
      </label>
      <div className="relative">
        <span translate="no" className="absolute left-4 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400">
          mail
        </span>
        <input
          id="userEmail"
          name="userEmail"
          type="email"
          autoComplete="email"
          value={formData.userEmail}
          onChange={handleInputChange}
          className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
          placeholder="admin@example.com"
          required
        />
      </div>
    </div>
  );
}

type AdminLoginFormProps = Record<'handleSubmit' | 'formData' | 'handleInputChange', any>
  & { error: string; loading: boolean };

function AdminLoginForm({ handleSubmit, error, formData, handleInputChange, loading }: AdminLoginFormProps) {
  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <span translate="no" className="notranslate material-symbols-outlined text-red-500">error</span>
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      <AdminLoginPasswordField formData={formData} handleInputChange={handleInputChange} />

      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
          {tr('Password')}
        </label>
        <div className="relative">
          <span translate="no" className="absolute left-4 top-1/2 -translate-y-1/2 notranslate material-symbols-outlined text-slate-400">
            lock
          </span>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium"
            placeholder={tr('Enter your password')}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold rounded-lg shadow-lg shadow-indigo-500/50 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span translate="no" className="notranslate material-symbols-outlined animate-spin">sync</span>
            <span>{tr('Signing in...')}</span>
          </>
        ) : (
          <>
            <span translate="no" className="notranslate material-symbols-outlined">login</span>
            <span>{tr('Sign In')}</span>
          </>
        )}
      </button>
    </form>
  );
}

type AdminLoginIntroProps = Record<'handleSubmit' | 'formData' | 'handleInputChange', any>
  & { error: string; loading: boolean };

function AdminLoginIntro({ handleSubmit, error, formData, handleInputChange, loading }: AdminLoginIntroProps) {
  return (
    <div className="w-full max-w-md">
      {/* Logo/Brand */}
      <div className="text-center mb-8">
        <div className="mb-4"><LanguageSwitch /></div>
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-500/20 mb-4">
          <span translate="no" className="notranslate material-symbols-outlined text-white text-3xl">admin_panel_settings</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{tr('Admin Portal')}</h1>
        <p className="text-slate-600">{tr('Sign in to access the admin dashboard')}</p>
      </div>

      {/* Login Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8">
        <AdminLoginForm handleSubmit={handleSubmit} error={error} formData={formData} handleInputChange={handleInputChange} loading={loading} />

        <div className="mt-6 space-y-4 border-t border-slate-200 pt-6">
          <p className="text-center text-xs font-medium text-slate-500">
            {tr('Secure admin access only. Unauthorized access is prohibited.')}
          </p>
          <p className="text-center text-sm text-slate-600">
            {tr('First-time setup?')}{' '}
            <Link href="/admin/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">
              {tr('Create admin account')}
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-base">arrow_back</span>
          {tr('Back to Home')}
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [formData, setFormData] = useState({
    userEmail: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if already logged in as admin
    if (isLoggedIn() && currentUser) {
      if (isAdminPortalRole(currentUser?.userRole)) {
        router.push('/admin');
      }
    }
  }, [currentUser, router]);

  // Sent here because the account was suspended while logged in.
  useEffect(() => {
    if (router.query.reason === 'suspended') setError(tr('Your account is suspended. Contact support.'));
  }, [router.query.reason]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.userEmail || !formData.password) {
      setError(tr('Please fill in all fields'));
      setLoading(false);
      return;
    }

    try {
      await adminLogInWithEmail(formData.userEmail, formData.password);
      router.push('/admin');
    } catch (err: any) {
      setError(err?.message || tr('Login failed. Please check your credentials.'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center p-4">
      <AdminLoginIntro handleSubmit={handleSubmit} error={error} formData={formData} handleInputChange={handleInputChange} loading={loading} />
    </div>
  );
}
