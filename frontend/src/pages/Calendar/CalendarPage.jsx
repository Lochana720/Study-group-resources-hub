import React, { useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import AddTaskModal from '../../components/Calendar/AddTaskModal';
import TaskDetailModal from '../../components/Calendar/TaskDetailModal';
import DailyWorkloadBar from '../../components/Calendar/DailyWorkloadBar';

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Dummy events
  const events = [
    {
      title: 'High Priority Task',
      start: new Date(new Date().setHours(10, 0)),
      end: new Date(new Date().setHours(12, 0)),
      priority: 'High',
      subject: 'Math',
      estimatedHours: 2,
      status: 'Pending'
    },
    {
      title: 'Medium Priority Task',
      start: moment().add(1, 'days').set({ hour: 14, minute: 0 }).toDate(),
      end: moment().add(1, 'days').set({ hour: 16, minute: 0 }).toDate(),
      priority: 'Medium',
      subject: 'Science',
      estimatedHours: 2,
      status: 'In Progress'
    }
  ];

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3174ad';
    if (event.priority === 'High') backgroundColor = 'red';
    else if (event.priority === 'Medium') backgroundColor = 'orange';
    else if (event.priority === 'Low') backgroundColor = 'green';

    return {
      style: {
        backgroundColor,
        borderRadius: '5px',
        opacity: 0.8,
        color: 'white',
        border: 'none',
        display: 'block'
      }
    };
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setIsDetailModalOpen(true);
  };

  const handleSelectSlot = () => {
    setIsAddModalOpen(true);
  };

  // Custom components for RBC to show workload bar
  const components = {
    month: {
      dateHeader: ({ label }) => (
        <div className="flex flex-col w-full p-1">
          <span className="text-right text-xs font-semibold text-gray-500">{label}</span>
          <DailyWorkloadBar totalHours={2} />
        </div>
      )
    },
    week: {
      header: ({ label }) => (
        <div className="flex flex-col items-center py-2">
          <span className="font-bold text-gray-700">{label}</span>
          <div className="w-16">
            <DailyWorkloadBar totalHours={2} />
          </div>
        </div>
      )
    }
  };

  return (
    <div className="p-6 h-full bg-white">
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Study Calendar</h1>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition"
        >
          Add Task
        </button>
      </div>
      
      <div className="h-[700px] border rounded-lg p-4 shadow-sm">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          views={['month', 'week', 'day']}
          defaultView="month"
          components={components}
        />
      </div>

      <AddTaskModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
      
      <TaskDetailModal 
        isOpen={isDetailModalOpen} 
        onClose={() => setIsDetailModalOpen(false)} 
        event={selectedEvent}
      />
    </div>
  );
};

export default CalendarPage;
