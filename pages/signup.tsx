/** Sign-up page: create a buyer or provider account. */
import React from 'react';
import { userVar } from '../apollo/store';
import { signUpNew, normalizeRole, isValidRole } from '../libs/auth';
import { tr } from '../libs/i18n';
import { nameProblem } from '../libs/utils/name';
import { useSignupForm, SignupLoginLink, SignupIntro } from '@/libs/components/auth/SignupSections';

export default function SignupPage() {
  const { setError, setLoading, formData, selectedRole, router, setSelectedRole, error, handleInputChange, loading } = useSignupForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.userNick || !formData.email || !formData.password) {
      setError(tr('Please fill in all fields'));
      setLoading(false);
      return;
    }

    const nameErr = nameProblem(formData.userNick);
    if (nameErr) {
      setError(nameErr);
      setLoading(false);
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setError(tr('Please enter a valid email address.'));
      setLoading(false);
      return;
    }

    // Note: Backend may have different password requirements
    // Remove this validation if backend allows shorter passwords
    if (formData.password.length < 6) {
      setError(tr('Password must be at least 6 characters'));
      setLoading(false);
      return;
    }

    try {
      await signUpNew({
        userNick: formData.userNick?.trim() || '',
        email: formData.email?.trim().toLowerCase() || '',
        password: formData.password,
        memberType: selectedRole,
      });

      await new Promise(resolve => setTimeout(resolve, 200));

      const actualUser = userVar();
      const userRole = normalizeRole(actualUser?.userRole);

      if (!userRole || !isValidRole(userRole)) {
        setError(tr('Account created but unable to determine role. Please try logging in.'));
        setLoading(false);
        return;
      }

      if (userRole === 'PROVIDER') {
        router.push('/provider/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      const errorMessage = err?.message || 'Signup failed. Please try again.';
      setError(errorMessage);
      console.warn('Signup error:', {
        message: err?.message,
        graphQLErrors: err?.graphQLErrors,
        networkError: err?.networkError,
        fullError: err,
      });
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <SignupLoginLink />

      <SignupIntro selectedRole={selectedRole} setSelectedRole={setSelectedRole} handleSubmit={handleSubmit} error={error} formData={formData} handleInputChange={handleInputChange} loading={loading} />

      <footer className="signup-page-footer">
        <p className="signup-page-footer-text">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
      </footer>
    </div>
  );
}
