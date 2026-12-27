import React from 'react';
import Image from 'next/image';
import { ProviderSidebar } from '../../libs/components/dashboard/ProviderSidebar';
import { ProviderHeader } from '../../libs/components/dashboard/ProviderHeader';
import { tr } from '../../libs/i18n';

export default function ProviderHelpSupportPage() {
  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-slate-50 via-white to-slate-50 overflow-hidden antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <ProviderSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <ProviderHeader title={tr('Help & Support')} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Header (clean gradient, no external photo) */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 rounded-3xl border border-indigo-500/40 shadow-lg overflow-hidden">
              <div className="relative h-80 flex items-center justify-center">
                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top,_#ffffff40,_transparent_55%),radial-gradient(circle_at_bottom,_#0f172a80,_transparent_55%)]" />
                <div className="relative text-center px-8">
                  <h1 className="text-5xl font-black text-white mb-4">{tr('Help & Support Center')}</h1>
                  <p className="text-xl font-semibold text-white/95 max-w-2xl mx-auto">
                    {tr('Find answers to frequently asked questions and get the help you need')}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a href="#getting-started" className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                    <span translate="no" className="notranslate material-symbols-outlined text-indigo-600 dark:text-indigo-400">rocket_launch</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{tr('Getting Started')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tr('New to the platform?')}</p>
                  </div>
                </div>
              </a>
              <a href="#quotes" className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <span translate="no" className="notranslate material-symbols-outlined text-emerald-600 dark:text-emerald-400">request_quote</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{tr('Quotes & Bidding')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tr('Manage your quotes')}</p>
                  </div>
                </div>
              </a>
              <a href="#orders" className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <span translate="no" className="notranslate material-symbols-outlined text-amber-600 dark:text-amber-400">shopping_bag</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{tr('Orders & Projects')}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tr('Working on projects')}</p>
                  </div>
                </div>
              </a>
            </div>

            {/* FAQ Sections */}
            <div className="space-y-6">
              {/* Getting Started */}
              <section id="getting-started" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span translate="no" className="notranslate material-symbols-outlined text-indigo-600 dark:text-indigo-400">rocket_launch</span>
                  {tr('Getting Started')}
                </h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I create my provider profile?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Go to Settings → Organization and fill in your organization details, including name, description, category, and services. This helps buyers find you when searching for providers.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('What information should I include in my profile?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Include a clear description of your services, your expertise areas, portfolio examples, and any certifications. The more detailed your profile, the more likely buyers will choose you.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I find jobs to bid on?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Navigate to "Find Jobs" in the sidebar. You can filter by category, subcategory, budget, and urgency. Browse open service requests and submit quotes for projects that match your expertise.')}
                    </p>
                  </div>
                </div>
              </section>

              {/* Quotes & Bidding */}
              <section id="quotes" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span translate="no" className="notranslate material-symbols-outlined text-emerald-600 dark:text-emerald-400">request_quote</span>
                  {tr('Quotes & Bidding')}
                </h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I submit a quote?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Click "Propose" on any open job listing. Fill in your quote amount, message explaining your approach, and valid until date. Make sure your quote is competitive and clearly explains why you\'re the best fit.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('Can I edit or delete my quote?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Yes! For PENDING quotes, you can edit or delete them. Go to "View Quotes" on the job, then use the "Edit Quote" or "Delete Quote" buttons. Once a quote is accepted or rejected, you cannot modify it.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('What happens after I submit a quote?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('The buyer will review your quote along with others. If they accept your quote, you\'ll receive a notification and an order will be created. You can then start working on the project.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I see all my quotes?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Go to Dashboard → My Quotes to see all quotes you\'ve submitted, their status (Pending, Accepted, Rejected), and manage them.')}
                    </p>
                  </div>
                </div>
              </section>

              {/* Orders & Projects */}
              <section id="orders" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span translate="no" className="notranslate material-symbols-outlined text-amber-600 dark:text-amber-400">shopping_bag</span>
                  {tr('Orders & Projects')}
                </h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('What happens when my quote is accepted?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('An order is automatically created. You\'ll see it in Dashboard → Active Orders. You can communicate with the buyer and start working on the project deliverables.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I track my active projects?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Go to Dashboard → Active Orders to see all your active projects, their status, deadlines, and communicate with buyers.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('What if I need to communicate with the buyer?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Use the messaging system within each order to communicate with buyers. Keep all project-related discussions in one place for better organization.')}
                    </p>
                  </div>
                </div>
              </section>

              {/* Account & Settings */}
              <section id="account" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span translate="no" className="notranslate material-symbols-outlined text-slate-600 dark:text-slate-400">settings</span>
                  {tr('Account & Settings')}
                </h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I update my profile information?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Go to Settings → Profile to update your personal information, or Settings → Organization to update your organization details.')}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{tr('How do I change my password?')}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {tr('Navigate to Settings → Security to change your password. Make sure to use a strong, unique password.')}
                    </p>
                  </div>
                </div>
              </section>

              {/* Contact Support */}
              <section className="bg-gradient-to-r from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-xl border border-indigo-200 dark:border-indigo-800 p-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <span translate="no" className="notranslate material-symbols-outlined text-indigo-600 dark:text-indigo-400">support_agent</span>
                  {tr('Still Need Help?')}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {tr('If you couldn\'t find the answer you\'re looking for, our support team is here to help.')}
                </p>
                <div className="flex flex-wrap gap-3">
                  <a 
                    href="mailto:support@smeconnect.com" 
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-sm">email</span>
                    {tr('Email Support')}
                  </a>
                  <button 
                    type="button"
                    className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-default"
                  >
                    <span translate="no" className="notranslate material-symbols-outlined text-sm">phone</span>
                    {tr('Call Support')}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
