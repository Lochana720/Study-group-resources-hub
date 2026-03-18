import React from 'react';

const DailyWorkloadBar = ({ totalHours }) => {
  const maxHours = 8;
  const percentage = Math.min((totalHours / maxHours) * 100, 100);
  
  let colorClass = 'bg-green-500'; // Under 4h
  if (totalHours >= 8) {
    colorClass = 'bg-red-500'; // Near/over 8h
  } else if (totalHours >= 4) {
    colorClass = 'bg-orange-500'; // 4-7h
  }

  return (
    <div className="w-full mt-1 mb-1">
      <div className="flex justify-between items-center mb-0.5 px-0.5">
        <span className="text-[10px] font-bold text-slate-500">{totalHours}h</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div 
          className={`h-full ${colorClass} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default DailyWorkloadBar;
