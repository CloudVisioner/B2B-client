/** Buyer settings: company profile and personal profile. */
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn } from '../libs/auth';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { Header } from '../libs/components/dashboard/Header';
import { tr, msg } from '../libs/i18n';
import { BuyerOrganizationTab } from '../libs/components/buyer-settings/BuyerOrganizationTab';
import { BuyerProfileTab } from '../libs/components/buyer-settings/BuyerProfileTab';

/* ═══════════════════════════════════════════════════════════
   Tab definitions
   ═══════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'organization', label: msg('Organization'), icon: 'business' },
  { id: 'profile', label: msg('Profile'), icon: 'person' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function SettingsFooter({ router }: { router: any }) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-10 mt-10 border-t border-[var(--border)]">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
      <button
        onClick={() => router.push('/marketplace')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">groups</span>
        {tr('Browse Talent')}
      </button>
      <button
        onClick={() => router.push('/organizations')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
        {tr('Manage Organizations')}
      </button>
      <button
        onClick={() => router.push('/help-support')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
        {tr('Help & Support')}
      </button>
    </div>
  );
}

type SettingsContentProps = Record<'renderTab' | 'router', any>
  & { setActiveTab: React.Dispatch<React.SetStateAction<"organization" | "profile">>; activeTab: "organization" | "profile" };

function SettingsContent({ setActiveTab, activeTab, renderTab, router }: SettingsContentProps) {
  return (
    <div className="max-w-5xl mx-auto px-10 py-10">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{tr('Settings')}</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">{tr('Manage your account, organization, and preferences')}</p>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1.5 mb-8">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span translate="no"
              className="notranslate material-symbols-outlined text-lg"
              style={activeTab === tab.id ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {tab.icon}
            </span>
            {tr(tab.label)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {renderTab()}

      {/* Management Footer */}
      <SettingsFooter router={router} />
      <div className="pb-8 mt-4">
        <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const tabParam = router.query.tab as string;
  const [activeTab, setActiveTab] = useState<TabId>(tabParam && TABS.find(t => t.id === tabParam) ? (tabParam as TabId) : 'organization');

  useEffect(() => {
    if (tabParam && TABS.find(t => t.id === tabParam)) {
      setActiveTab(tabParam as TabId);
    }
  }, [tabParam]);

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) router.push('/login');
  }, [router]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }
  if (!isLoggedIn()) return null;

  const renderTab = () => {
    switch (activeTab) {
      case 'organization': return <BuyerOrganizationTab />;
      case 'profile': return <BuyerProfileTab />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header title={tr('Settings')} />
        <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
          <SettingsContent setActiveTab={setActiveTab} activeTab={activeTab} renderTab={renderTab} router={router} />
        </main>
      </div>
    </div>
  );
}
