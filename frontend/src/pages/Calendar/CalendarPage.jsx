import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useCalendarTasks } from '../../hooks/useCalendarTasks';
import AddTaskModal from '../../components/Calendar/AddTaskModal';

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const { tasks, loading, error, refreshTasks } = useCalendarTasks();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState(null);

  const handleSelectSlot = ({ start }) => {
    setSelectedDate(start);
    setIsModalOpen(true);
  };

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6'; // Default blue

    if (event.priority === 'High') {
      backgroundColor = '#ef4444'; // red-500
    } else if (event.priority === 'Medium') {
      backgroundColor = '#f97316'; // orange-500
    } else if (event.priority === 'Low') {
      backgroundColor = '#22c55e'; // green-500
    }

    const style = {
      backgroundColor,
      borderRadius: '5px',
      opacity: 0.8,
      color: 'white',
      border: '0px',
      display: 'block'
    };
    return {
      style: style
    };
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading calendar...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">Error: {error}</div>;
  }

  return (
    <div style={{ height: '80vh', padding: '20px' }}>
      <h1 className="text-2xl font-bold mb-4 text-slate-800">Project Calendar</h1>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-full">
        <Calendar
          localizer={localizer}
          events={tasks}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventStyleGetter}
          views={['month', 'week', 'day']}
          selectable
          onSelectSlot={handleSelectSlot}
        />
      </div>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDate={selectedDate}
        onRefresh={refreshTasks}
      />
    </div>
  );
};

export default CalendarPage;
