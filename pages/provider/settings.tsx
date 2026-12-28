/** Provider settings: company profile and personal profile. */
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn } from '../../libs/auth';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../../libs/components/dashboard/ProviderHeader';
import { tr, msg } from '../../libs/i18n';
import { ProviderOrganizationTab } from '../../libs/components/provider-settings/ProviderOrganizationTab';
import { ProviderProfileTab } from '../../libs/components/provider-settings/ProviderProfileTab';

/* ═══════════════════════════════════════════════════════════
   Tab definitions
   ═══════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'organization', label: msg('Organization'), icon: 'business' },
  { id: 'profile', label: msg('Profile'), icon: 'person' },
] as const;

type TabId = (typeof TABS)[number]['id'];

type ProviderSettingsHeaderProps = { activeTab: "organization" | "profile"; setActiveTab: React.Dispatch<React.SetStateAction<"organization" | "profile">>; renderTabContent: any };

function ProviderSettingsHeader({ activeTab, setActiveTab, renderTabContent }: ProviderSettingsHeaderProps) {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">{tr('Settings')}</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">{tr('Manage your account, organization, and preferences')}</p>
      </div>

      {/* Tabs */}
      <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-1.5 flex gap-1.5">
        {TABS.map((tab) => {
          const IconComponent = tab.icon === 'business' ? 'business' :
                              tab.icon === 'person' ? 'person' :
                              'credit_card';
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold text-sm transition-all ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span translate="no" className="notranslate material-symbols-outlined text-lg">{IconComponent}</span>
              {tr(tab.label)}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Main Settings Page
   ═══════════════════════════════════════════════════════════ */
export default function ProviderSettingsPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('organization');

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/login');
      return;
    }
    const role = currentUser?.userRole;
    if (role && role !== 'PROVIDER' && role !== 'provider') {
      router.push('/dashboard');
    }
  }, [router, currentUser]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn()) return null;

  const renderTabContent = () => {
    switch (activeTab) {
      case 'organization':
        return <ProviderOrganizationTab />;
      case 'profile':
        return <ProviderProfileTab />;
      default:
        return <ProviderOrganizationTab />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden antialiased">
      <ProviderSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <ProviderHeader title={tr('Settings')} />
        <main className="flex-1 overflow-y-auto p-8 bg-slate-50 dark:bg-slate-900">
          <ProviderSettingsHeader activeTab={activeTab} setActiveTab={setActiveTab} renderTabContent={renderTabContent} />
        </main>
      </div>
    </div>
  );
}
