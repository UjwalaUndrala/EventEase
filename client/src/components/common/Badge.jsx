import React from 'react';

export const CategoryBadge = ({ category, className = '' }) => {
  const styles = {
    hackathon: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    workshop: 'bg-sky-50 text-sky-700 border-sky-200/80',
    coding: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    symposium: 'bg-purple-50 text-purple-700 border-purple-200/80',
    cultural: 'bg-rose-50 text-rose-700 border-rose-200/80',
    sports: 'bg-amber-50 text-amber-700 border-amber-200/80',
    webinar: 'bg-teal-50 text-teal-700 border-teal-200/80',
    other: 'bg-slate-50 text-slate-700 border-slate-200/80'
  };

  const style = styles[category?.toLowerCase()] || styles.other;
  const label = category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Event';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${style} ${className}`}
    >
      {label}
    </span>
  );
};

export const StatusBadge = ({ status, className = '' }) => {
  const styles = {
    confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    attended: 'bg-blue-50 text-blue-700 border-blue-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    published: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    draft: 'bg-slate-50 text-slate-600 border-slate-200'
  };

  const style = styles[status?.toLowerCase()] || styles.pending;
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {label}
    </span>
  );
};

export const ModeBadge = ({ mode, className = '' }) => {
  const styles = {
    offline: 'bg-slate-100 text-slate-700 border-slate-200',
    online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    hybrid: 'bg-purple-50 text-purple-700 border-purple-200'
  };

  const style = styles[mode?.toLowerCase()] || styles.offline;
  const label = mode ? mode.charAt(0).toUpperCase() + mode.slice(1) : 'In-Person';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border uppercase tracking-wider ${style} ${className}`}
    >
      {label}
    </span>
  );
};
