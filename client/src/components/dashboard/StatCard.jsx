import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const themeStyles = {
  blue: {
    bgIcon: 'bg-blue-50 text-blue-600 border border-blue-100',
    badge: 'bg-blue-50 text-blue-700',
    ring: 'hover:border-blue-200'
  },
  emerald: {
    bgIcon: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    badge: 'bg-emerald-50 text-emerald-700',
    ring: 'hover:border-emerald-200'
  },
  purple: {
    bgIcon: 'bg-purple-50 text-purple-600 border border-purple-100',
    badge: 'bg-purple-50 text-purple-700',
    ring: 'hover:border-purple-200'
  },
  amber: {
    bgIcon: 'bg-amber-50 text-amber-600 border border-amber-100',
    badge: 'bg-amber-50 text-amber-700',
    ring: 'hover:border-amber-200'
  }
};

const StatCard = ({ title, value, icon: Icon, change, trend = 'up', theme = 'blue', subtitle }) => {
  const currentTheme = themeStyles[theme] || themeStyles.blue;

  return (
    <div
      className={`bg-white rounded-2xl p-3.5 sm:p-6 border border-slate-100 shadow-sm ${currentTheme.ring} transition-all duration-300 hover:shadow-md flex flex-col justify-between`}
    >
      <div className="flex items-center justify-between mb-2 sm:mb-4">
        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 truncate max-w-[110px] sm:max-w-none">
          {title}
        </span>
        <div className={`w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${currentTheme.bgIcon}`}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      <div>
        <div className="flex items-baseline flex-wrap gap-1 sm:gap-2 mb-0.5 sm:mb-1">
          <span className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {value}
          </span>
          {change && (
            <span
              className={`inline-flex items-center text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded-full ${
                trend === 'up'
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {trend === 'up' ? (
                <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5" />
              )}
              {change}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
