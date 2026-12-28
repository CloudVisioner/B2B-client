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

export default function AdminSignupPage() {
  const { setError, setLoading, formData, router, error, adminExists, handleInputChange, loading } = useAdminSignupForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.userNick || !formData.email || !formData.password || !formData.confirmPassword) {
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

    if (formData.password.length < 8) {
      setError(tr('Password must be at least 8 characters'));
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(tr('Passwords do not match'));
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
      <AdminSignupPanel handleSubmit={handleSubmit} error={error} adminExists={adminExists} formData={formData} handleInputChange={handleInputChange} loading={loading} />
    </div>
  );
}
