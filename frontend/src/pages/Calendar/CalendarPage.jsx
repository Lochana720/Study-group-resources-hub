import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  return (
    <div style={{ height: '80vh', padding: '20px' }}>
      <h1 className="text-2xl font-bold mb-4 text-slate-800">Project Calendar</h1>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-full">
        <Calendar
          localizer={localizer}
          events={[]}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
        />
      </div>
    </div>
  );
};

export default CalendarPage;
