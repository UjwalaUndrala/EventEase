import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

const CategoryDistributionChart = ({ categoriesData }) => {
  const data = categoriesData && categoriesData.length > 0 ? categoriesData : [
    { name: 'Hackathon', value: 4 },
    { name: 'Workshop', value: 3 },
    { name: 'Coding', value: 2 },
    { name: 'Symposium', value: 1 }
  ];

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between w-full min-w-0 overflow-hidden">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">Events by Category</h3>
          <p className="text-[11px] sm:text-xs text-slate-400 font-medium">Distribution across disciplines</p>
        </div>
      </div>

      <div className="h-44 sm:h-48 w-full relative min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value, name) => [`${value} Events (${Math.round((value / total) * 100)}%)`, name]}
              contentStyle={{
                backgroundColor: '#0f172a',
                border: 'none',
                borderRadius: '0.75rem',
                color: '#fff',
                fontSize: '11px'
              }}
            />
            <Pie
              data={data}
              innerRadius={45}
              outerRadius={68}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg sm:text-xl font-black text-slate-900">{total}</span>
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</span>
        </div>
      </div>

      {/* Custom Legend */}
      <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-3 sm:mt-4 pt-3 border-t border-slate-100">
        {data.slice(0, 4).map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-[11px] sm:text-xs min-w-0">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: COLORS[idx % COLORS.length] }}
            />
            <span className="text-slate-600 truncate">{item.name}</span>
            <span className="text-slate-900 font-bold ml-auto pl-1">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryDistributionChart;
