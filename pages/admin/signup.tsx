import React, { useState, useEffect } from 'react';
import LanguageSwitch from '../../libs/components/common/LanguageSwitch';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { adminSignUp, normalizeRole, isValidRole, isLoggedIn, isAdminPortalRole } from '../../libs/auth';
import { tr } from '../../libs/i18n';
import { nameProblem } from '../../libs/utils/name';
import { useAdminSignupForm, AdminSignupPanel } from '@/libs/components/admin/AdminSignupSections';

/** The first thing wrong with the form, or an empty string. */
function signupProblem(formData: any): string {
  if (!formData.userNick || !formData.email || !formData.password || !formData.confirmPassword) return tr('Please fill in all fields');

  const nameErr = nameProblem(formData.userNick);
  if (nameErr) return nameErr;

  if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) return tr('Please enter a valid email address.');

  if (formData.password.length < 8) return tr('Password must be at least 8 characters');

  if (formData.password !== formData.confirmPassword) return tr('Passwords do not match');
  return '';
}

/** Submit handler of the sign-up form: check, create the account, open the right page. */
function adminSignupSubmit({ formData, router, setError, setLoading }: Record<'formData' | 'router' | 'setError' | 'setLoading', any>) {
  return async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      const problem = signupProblem(formData);
      if (problem) {
        setError(problem);
        setLoading(false);
        return;
      }

      try {
        await adminSignUp({
          userNick: formData.userNick?.trim() || '',
          email: formData.email?.trim().toLowerCase() || '',
          password: formData.password,
        });

        await new Promise(resolve => setTimeout(resolve, 200));

        const actualUser = userVar();
        const userRole = normalizeRole(actualUser?.userRole);

        if (!userRole || !isValidRole(userRole)) {
          setError(tr('Account created but unable to determine role. Please contact support.'));
          setLoading(false);
          return;
        }

        // If admin role is set, redirect to admin dashboard
        if (isAdminPortalRole(userRole)) {
          setLoading(false);
          router.push('/admin');
        } else {
          setError(tr('Admin account creation requires special permissions. Please contact system administrator.'));
          setLoading(false);
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Signup failed. Please try again.';
        setError(errorMessage);
        console.warn('Admin signup error:', err);
        setLoading(false);
      }
  };
}

export default function AdminSignupPage() {
  const { setError, setLoading, formData, router, error, adminExists, handleInputChange, loading } = useAdminSignupForm();

  const handleSubmit = adminSignupSubmit({ formData, router, setError, setLoading });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
      <AdminSignupPanel handleSubmit={handleSubmit} error={error} adminExists={adminExists} formData={formData} handleInputChange={handleInputChange} loading={loading} />
    </div>
  );
}
