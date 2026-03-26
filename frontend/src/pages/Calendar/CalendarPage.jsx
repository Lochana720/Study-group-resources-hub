import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import axios from 'axios';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import AddTaskModal from '../../components/Calendar/AddTaskModal';
import TaskDetailModal from '../../components/Calendar/TaskDetailModal';
import DailyWorkloadBar from '../../components/Calendar/DailyWorkloadBar';
import { useAuth } from '../../context/AuthContext';

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editEvent, setEditEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  // Controlled component state for navigation and view
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      if (!token) return;
      const response = await axios.get('http://localhost:5000/api/calendar', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const transformedEvents = response.data.map(task => {
        const date = new Date(task.date);
        const [startH, startM] = task.startTime.split(':');
        const [endH, endM] = task.endTime.split(':');
        
        const startTime = new Date(date);
        startTime.setHours(parseInt(startH), parseInt(startM));
        
        const endTime = new Date(date);
        endTime.setHours(parseInt(endH), parseInt(endM));
        
        return {
          id: task._id,
          title: task.title,
          start: startTime,
          end: endTime,
          priority: task.priority,
          subject: task.subjectModule,
          estimatedHours: parseFloat(task.estimatedHours) || 0,
          status: task.status,
          description: task.description
        };
      });
      
      setEvents(transformedEvents);
      setError(null);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  const eventStyleGetter = useCallback((event) => {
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
        display: 'block',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        padding: '2px 5px'
      }
    };
  }, []);

  const dayPropGetter = useCallback((dateValue) => {
    const isToday = moment(dateValue).isSame(new Date(), 'day');
    const isSelected = selectedDay && moment(dateValue).isSame(selectedDay, 'day');

    if (isToday) {
      return {
        style: {
          backgroundColor: '#dbeafe', // blue-100
          border: '2px solid #2563eb', // blue-600
          fontWeight: 'bold',
          transition: 'all 0.2s ease'
        }
      };
    } else if (isSelected) {
      return {
        style: {
          backgroundColor: '#eff6ff', // Light blue background (blue-50)
          border: '2px solid #3b82f6', // Bright blue border (blue-500)
          transition: 'all 0.2s ease'
        }
      };
    }
    return {};
  }, [selectedDay]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setIsDetailModalOpen(true);
  };

  const handleSelectSlot = (slotInfo) => {
    setSelectedDay(slotInfo.start);
    setDate(slotInfo.start); // Sync current date view to clicked slot
    setIsAddModalOpen(true);
  };

  const onNavigate = useCallback((newDate) => setDate(newDate), []);
  const onViewChange = useCallback((newView) => setView(newView), []);

  // Helper to calculate workload for a specific date
  const getWorkloadForDate = useCallback((dateValue) => {
    const formattedDate = moment(dateValue).format('YYYY-MM-DD');
    return events
      .filter(event => moment(event.start).format('YYYY-MM-DD') === formattedDate)
      .reduce((total, event) => total + (event.estimatedHours || 0), 0);
  }, [events]);

  // Custom components for RBC to show workload bar
  const components = useMemo(() => ({
    month: {
      dateHeader: ({ label, date: dayDate }) => {
        const hours = getWorkloadForDate(dayDate);
        return (
          <div className="flex flex-col w-full p-1">
            <span className="text-right text-xs font-semibold text-gray-500">{label}</span>
            {hours > 0 && <DailyWorkloadBar totalHours={hours} />}
          </div>
        );
      }
    },
    week: {
      header: ({ label, date: dayDate }) => {
        const hours = getWorkloadForDate(dayDate);
        return (
          <div className="flex flex-col items-center py-2">
            <span className="font-bold text-gray-700">{label}</span>
            {hours > 0 && (
              <div className="w-16">
                <DailyWorkloadBar totalHours={hours} />
              </div>
            )}
          </div>
        );
      }
    }
  }), [getWorkloadForDate]);

  return (
    <div className="p-6 h-full bg-white">
      <div className="mb-4 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Study Calendar</h1>
          <div className="flex items-center space-x-6 mt-3">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2 shadow-sm"></div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">High</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-orange-500 mr-2 shadow-sm"></div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Medium</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2 shadow-sm"></div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Low</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow-lg shadow-blue-100 transition-all active:scale-95 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          <span className="uppercase tracking-wide text-xs">Add Task</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded border border-red-200">
          {error}
        </div>
      )}
      
      <div className="h-[700px] border rounded-lg p-4 shadow-sm relative">
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-50 z-10 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}
        {!loading && events.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <p className="text-gray-500 bg-white px-4 py-2 rounded shadow border border-gray-100">No tasks scheduled. Click a date to add one.</p>
          </div>
        )}
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={eventStyleGetter}
          dayPropGetter={dayPropGetter}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          views={['month', 'week', 'day']}
          date={date}
          view={view}
          onNavigate={onNavigate}
          onView={onViewChange}
          components={components}
        />
      </div>

      <AddTaskModal 
        isOpen={isAddModalOpen} 
        onClose={(refresh) => {
          setIsAddModalOpen(false);
          setEditEvent(null);
          if (refresh === true) fetchTasks();
        }} 
        selectedDate={selectedDay}
        editEvent={editEvent}
        events={events}
      />
      
      <TaskDetailModal 
        isOpen={isDetailModalOpen} 
        onClose={(refresh) => {
          setIsDetailModalOpen(false);
          if (refresh === true) fetchTasks();
        }} 
        event={selectedEvent}
        onEdit={() => {
          setEditEvent(selectedEvent);
          setIsDetailModalOpen(false);
          setIsAddModalOpen(true);
        }}
      />
    </div>
  );
};

export default CalendarPage;
