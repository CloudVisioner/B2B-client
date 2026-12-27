import React from 'react';
import LanguageSwitch from '../common/LanguageSwitch';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center pl-16 pr-3 md:px-8 flex-shrink-0">
      <div className="flex-1 min-w-0">
        <h1 className="truncate text-lg font-bold text-slate-900 md:text-2xl">{title}</h1>
        {subtitle && <p className="hidden truncate text-sm text-slate-500 mt-0.5 md:block">{subtitle}</p>}
      </div>
      <LanguageSwitch className="ml-2 flex-shrink-0 md:ml-4" />
    </header>
  );
};
