/** Login page for buyers and providers, with the demo buttons. */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { logInWithEmail, normalizeRole, isValidRole } from '../libs/auth';
import { tr } from '../libs/i18n';
import LanguageSwitch from '../libs/components/common/LanguageSwitch';
import { AI_PATH } from '../libs/components/common/AiLink';
import DemoButtons from '../libs/components/common/DemoButtons';

function LoginPasswordField({ formData, handleInputChange, loading }: Record<'formData' | 'handleInputChange', any> & { loading: boolean }) {
  return (
    <div className="form-group">
      <div className="form-label-row">
        <label className="form-label" htmlFor="userPassword">{tr('Password')}</label>
      </div>
      <input
        className="form-input"
        id="userPassword"
        name="userPassword"
        value={formData.userPassword}
        onChange={handleInputChange}
        placeholder={tr('Enter your password')}
        type="password"
        required
        disabled={loading}
      />
    </div>
  );
}

type LoginRoleChoiceProps = { setSelectedRole: React.Dispatch<React.SetStateAction<"provider" | "buyer">>; selectedRole: "provider" | "buyer" };

function LoginRoleChoice({ setSelectedRole, selectedRole }: LoginRoleChoiceProps) {
  return (
    <div className="role-selection">
      <button
        onClick={() => setSelectedRole('buyer')}
        className={`role-card ${selectedRole === 'buyer' ? 'role-card-active' : ''}`}
        type="button"
      >
        <div className={`role-icon ${selectedRole === 'buyer' ? 'role-icon-active' : ''}`}>
          <svg className="role-icon-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="role-title">{tr('Login as Buyer')}</h3>
        <p className="role-description">{tr('Manage your requests and hire experts.')}</p>
      </button>

      <button
        onClick={() => setSelectedRole('provider')}
        className={`role-card ${selectedRole === 'provider' ? 'role-card-active' : ''}`}
        type="button"
      >
        <div className={`role-icon ${selectedRole === 'provider' ? 'role-icon-active' : ''}`}>
          <svg className="role-icon-svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h3 className="role-title">{tr('Login as Provider')}</h3>
        <p className="role-description">{tr('Browse jobs and manage your quotes.')}</p>
      </button>
    </div>
  );
}

type LoginFormProps = Record<'handleSubmit' | 'formData' | 'handleInputChange', any>
  & { error: string; loading: boolean };

function LoginForm({ handleSubmit, error, formData, handleInputChange, loading }: LoginFormProps) {
  return (
    <form noValidate action="#" className="login-form" method="POST" onSubmit={handleSubmit}>
      {error && (
        <div className="login-form-error" style={{ 
          padding: '12px', 
          marginBottom: '16px', 
          backgroundColor: '#fee', 
          color: '#c33', 
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="userNick">{tr('Username')}</label>
        <input
          className="form-input"
          id="userNick"
          name="userNick"
          value={formData.userNick}
          onChange={handleInputChange}
          placeholder={tr('Enter your username')}
          type="text"
          required
          disabled={loading}
        />
      </div>

      <LoginPasswordField formData={formData} handleInputChange={handleInputChange} loading={loading} />

      <button
        className="btn-primary"
        type="submit"
        disabled={loading}
        style={{ opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? tr('Signing In...') : tr('Sign In')}
      </button>

    </form>
  );
}

type LoginPanelProps = Record<'handleSubmit' | 'formData' | 'handleInputChange', any>
  & { loading: boolean; setSelectedRole: React.Dispatch<React.SetStateAction<"provider" | "buyer">>; selectedRole: "provider" | "buyer"; error: string };

function LoginPanel({ loading, setSelectedRole, selectedRole, handleSubmit, error, formData, handleInputChange }: LoginPanelProps) {
  return (
    <div className="login-container">
      <div className="login-header">
        <LanguageSwitch className="mb-4" />
        <h1 className="login-title">{tr('Log in to SME Connect')}</h1>
        <p className="login-subtitle">{tr('Choose your dashboard to continue')}</p>
      </div>

      <DemoButtons disabled={loading} />

      <LoginRoleChoice setSelectedRole={setSelectedRole} selectedRole={selectedRole} />

      <LoginForm handleSubmit={handleSubmit} error={error} formData={formData} handleInputChange={handleInputChange} loading={loading} />

      <div className="login-footer">
        <p className="login-footer-text">
          {tr('New to SME Connect?')}{' '}
          <Link href="/signup" className="login-footer-link">
            {tr('Sign up')}
          </Link>
        </p>
      </div>

      {/* Back to Home */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-slate-400 hover:text-slate-600 dark:text-slate-300 dark:hover:text-white text-sm transition-colors inline-flex items-center gap-2"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-base">arrow_back</span>
          <span>{tr('Back to Home')}</span>
        </Link>
      </div>
    </div>
  );
}

type LoginSubmitHandlerArgs = Record<'formData' | 'router', any>
  & { setError: React.Dispatch<React.SetStateAction<string>>; setLoading: React.Dispatch<React.SetStateAction<boolean>>; selectedRole: "buyer" | "provider" };

function loginSubmitHandler({ setError, setLoading, formData, selectedRole, router }: LoginSubmitHandlerArgs) {
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.userNick || !formData.userPassword) {
      setError(tr('Please fill in all fields'));
      setLoading(false);
      return;
    }

    try {
      await logInWithEmail(formData.userNick, formData.userPassword);

      await new Promise(resolve => setTimeout(resolve, 200));

      const actualUser = userVar();
      const tokenRole = normalizeRole(actualUser?.userRole);
      const expectedRole = normalizeRole(selectedRole);

      if (!tokenRole || !isValidRole(tokenRole)) {
        setError(tr('Unable to determine your account role. Please try again.'));
        setLoading(false);
        return;
      }

      if (tokenRole !== expectedRole) {
        const actualLabel = tokenRole === 'PROVIDER' ? tr('Provider') : tr('Buyer');
        setError(
          tr('This account is registered as a {actualLabel}. Please select "{actualLabel2}" above to log in, or use a different account.', { actualLabel: actualLabel, actualLabel2: actualLabel })
        );
        setLoading(false);
        return;
      }

      if (router.query.next === 'ai') {
        router.push(AI_PATH); // a provider gets the "buyers only" message there
      } else if (tokenRole === 'PROVIDER') {
        router.push('/provider/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      const errorMessage = err?.message || tr('Login failed. Please check your credentials.');
      setError(errorMessage);
      console.warn('Login error:', err);
      setLoading(false);
    }
  };

  return { handleSubmit };
}

export default function LoginPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'provider'>('buyer');
  const [formData, setFormData] = useState({
    userNick: '',
    userPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Message when another page sent us here (not logged in, or the server rejected the token).
  useEffect(() => {
    const reason = router.query.reason;
    if (reason === 'login') setError(tr('Please log in to see that page.'));
    else if (reason === 'session') setError(tr('Your session ended. Please log in again.'));
    else if (reason === 'suspended') setError(tr('Your account is suspended. Contact support.'));
  }, [router.query.reason]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const { handleSubmit } = loginSubmitHandler({ setError, setLoading, formData, selectedRole, router });

  return (
    <div className="login-page">
      <LoginPanel loading={loading} setSelectedRole={setSelectedRole} selectedRole={selectedRole} handleSubmit={handleSubmit} error={error} formData={formData} handleInputChange={handleInputChange} />
    </div>
  );
}
