import React, { useState, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import { useCalendarTasks } from '../../hooks/useCalendarTasks';
import CalendarTaskModal from '../../components/Calendar/CalendarTaskModal';
import DailyWorkloadBar from '../../components/Calendar/DailyWorkloadBar';
import api from '../../utils/api';

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

const CalendarPage = () => {
  const { tasks, loading, error, refreshTasks } = useCalendarTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  // Calculate daily workload totals
  const workloadTotals = useMemo(() => {
    const totals = {};
    tasks.forEach(task => {
      const dateKey = moment(task.date).format('YYYY-MM-DD');
      totals[dateKey] = (totals[dateKey] || 0) + (task.estimatedHours || 0);
    });
    return totals;
  }, [tasks]);

  const handleSelectSlot = ({ start }) => {
    setSelectedTask(null);
    setSelectedDate(start);
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedTask(event);
    setIsModalOpen(true);
  };

  const handleEventDrop = async ({ event, start, end }) => {
    try {
      const updatedData = {
        date: moment(start).format('YYYY-MM-DD'),
        startTime: moment(start).format('HH:mm'),
        endTime: moment(end).format('HH:mm')
      };

      await api.put(`/calendar/${event.id}`, updatedData);
      refreshTasks();
    } catch (err) {
      console.error('Error rescheduling task:', err);
      alert('Failed to reschedule task: ' + (err.response?.data?.message || err.message));
    }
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
      borderRadius: '8px',
      opacity: 0.9,
      color: 'white',
      border: '0px',
      display: 'block',
      padding: '2px 5px',
      fontSize: '0.85rem'
    };
    return {
      style: style
    };
  };

  // Custom components for RBC
  const components = useMemo(() => ({
    month: {
      dateHeader: ({ label, date }) => {
        const dateKey = moment(date).format('YYYY-MM-DD');
        const totalHours = workloadTotals[dateKey] || 0;
        return (
          <div className="flex flex-col w-full p-1">
            <span className="text-right text-xs font-semibold text-slate-500">{label}</span>
            <DailyWorkloadBar totalHours={totalHours} />
          </div>
        );
      }
    },
    week: {
      header: ({ label, date }) => {
        const dateKey = moment(date).format('YYYY-MM-DD');
        const totalHours = workloadTotals[dateKey] || 0;
        return (
          <div className="flex flex-col items-center py-2">
            <span className="font-bold text-slate-700">{label}</span>
            <div className="w-16">
              <DailyWorkloadBar totalHours={totalHours} />
            </div>
          </div>
        );
      }
    },
    day: {
      header: ({ label, date }) => {
        const dateKey = moment(date).format('YYYY-MM-DD');
        const totalHours = workloadTotals[dateKey] || 0;
        return (
          <div className="flex flex-col items-center py-2">
            <span className="font-bold text-slate-700">{label}</span>
            <div className="w-24">
              <DailyWorkloadBar totalHours={totalHours} />
            </div>
          </div>
        );
      }
    }
  }), [workloadTotals]);

  if (loading && tasks.length === 0) {
    return <div className="flex items-center justify-center h-screen text-slate-500">Loading calendar...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500 font-medium">Error: {error}</div>;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] p-6 bg-slate-50/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Project Calendar</h1>
          <p className="text-slate-500 mt-1">Manage your tasks and track daily workload</p>
        </div>
        <div className="text-sm text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm font-medium">
          Drag tasks to reschedule
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 flex-1 overflow-hidden transition-all duration-300">
        <DnDCalendar
          localizer={localizer}
          events={tasks}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventStyleGetter}
          views={['month', 'week', 'day']}
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onEventDrop={handleEventDrop}
          resizable={false}
          popup
          components={components}
          className="rounded-lg overflow-hidden"
        />
      </div>

      <CalendarTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDate={selectedDate}
        task={selectedTask}
        onRefresh={refreshTasks}
      />
    </div>
  );
};

export default CalendarPage;
