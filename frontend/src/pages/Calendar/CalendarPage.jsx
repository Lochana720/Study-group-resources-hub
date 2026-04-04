import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import moment from 'moment';
import axios from 'axios';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import AddTaskModal from '../../components/Calendar/AddTaskModal';
import TaskDetailModal from '../../components/Calendar/TaskDetailModal';
import DailyWorkloadBar from '../../components/Calendar/DailyWorkloadBar';
import { useAuth } from '../../context/AuthContext';
import { jsPDF } from "jspdf";
import "jspdf-autotable";

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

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

  const onEventDrop = async ({ event, start, end }) => {
    const formattedDate = moment(start).format('YYYY-MM-DD');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      setError("Cannot move task to a past date.");
      setTimeout(() => setError(null), 3500);
      return;
    }

    const tasksOnDate = events.filter(e => {
      if (e.id === event.id) return false;
      return moment(e.start).format('YYYY-MM-DD') === formattedDate;
    });

    const totalExistingHours = tasksOnDate.reduce((sum, e) => sum + (e.estimatedHours || 0), 0);
    const newTaskHours = parseFloat(event.estimatedHours) || 0;

    if (tasksOnDate.length >= 3) {
      setError("Cannot move: maximum 3 assignments allowed per day.");
      setTimeout(() => setError(null), 3500);
      return;
    } else if (totalExistingHours + newTaskHours > 8) {
      setError(`Cannot move: Exceeds 8h daily limit (Current: ${totalExistingHours}h).`);
      setTimeout(() => setError(null), 3500);
      return;
    }

    // Optimistic update
    const updatedEvents = events.map(e => e.id === event.id ? { ...e, start, end } : e);
    setEvents(updatedEvents);

    try {
      const payload = {
        title: event.title,
        subjectModule: event.subject,
        date: start.toISOString(),
        startTime: moment(start).format('HH:mm'),
        endTime: moment(end).format('HH:mm'),
        estimatedHours: event.estimatedHours,
        priority: event.priority,
        status: event.status
      };
      await axios.put(`http://localhost:5000/api/calendar/${event.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      fetchTasks();
      setError("Failed to move task. Reverting...");
      setTimeout(() => setError(null), 3500);
    }
  };

  const onEventResize = async ({ event, start, end }) => {
    const durationMs = end - start;
    const estimatedHours = (durationMs / (1000 * 60 * 60)).toFixed(1);
    
    if (estimatedHours < 0.5 || estimatedHours > 8) {
      setError("Estimated Hours must be between 0.5 and 8.");
      setTimeout(() => setError(null), 3500);
      return;
    }

    const formattedDate = moment(start).format('YYYY-MM-DD');
    const tasksOnDate = events.filter(e => {
      if (e.id === event.id) return false;
      return moment(e.start).format('YYYY-MM-DD') === formattedDate;
    });

    const totalExistingHours = tasksOnDate.reduce((sum, e) => sum + (e.estimatedHours || 0), 0);
    
    if (totalExistingHours + parseFloat(estimatedHours) > 8) {
      setError(`Cannot resize: Exceeds 8h daily limit (Current: ${totalExistingHours}h).`);
      setTimeout(() => setError(null), 3500);
      return;
    }

    // Optimistic update
    const updatedEvents = events.map(e => e.id === event.id ? { 
      ...e, 
      start, 
      end, 
      estimatedHours: parseFloat(estimatedHours) 
    } : e);
    setEvents(updatedEvents);

    try {
      const payload = {
        title: event.title,
        subjectModule: event.subject,
        date: start.toISOString(),
        startTime: moment(start).format('HH:mm'),
        endTime: moment(end).format('HH:mm'),
        estimatedHours: estimatedHours,
        priority: event.priority,
        status: event.status
      };
      await axios.put(`http://localhost:5000/api/calendar/${event.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      fetchTasks();
      setError("Failed to resize task. Reverting...");
      setTimeout(() => setError(null), 3500);
    }
  };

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

  const exportToICS = () => {
    if (events.length === 0) {
      setError("No events to export.");
      return;
    }

    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Study Planner//ITPM Project//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ].join('\r\n') + '\r\n';

    events.forEach(event => {
      icsContent += [
        'BEGIN:VEVENT',
        `UID:${event.id}@studyplanner.app`,
        `DTSTAMP:${formatDate(new Date())}`,
        `DTSTART:${formatDate(event.start)}`,
        `DTEND:${formatDate(event.end)}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${(event.description || '') + ' (Subject: ' + (event.subject || 'N/A') + ')'}`,
        'END:VEVENT'
      ].join('\r\n') + '\r\n';
    });

    icsContent += 'END:VCALENDAR';

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'study-schedule.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    if (events.length === 0) {
      setError("No events to export.");
      return;
    }

    const doc = new jsPDF();
    const tableColumn = ["Date", "Time", "Task Title", "Subject", "Priority", "Hrs"];
    const tableRows = [];

    // Sort events by date and time
    const sortedEvents = [...events].sort((a, b) => a.start - b.start);

    sortedEvents.forEach(event => {
      const taskData = [
        moment(event.start).format('YYYY-MM-DD'),
        `${moment(event.start).format('HH:mm')} - ${moment(event.end).format('HH:mm')}`,
        event.title,
        event.subject || 'N/A',
        event.priority,
        event.estimatedHours
      ];
      tableRows.push(taskData);
    });

    // Add PDF Header
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // blue-600
    doc.text("UniTask Study Schedule", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${moment().format('MMMM Do YYYY, h:mm a')}`, 14, 28);
    doc.text(`Total Tasks: ${events.length}`, 14, 33);

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], halign: 'center' },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 35 },
        2: { cellWidth: 'auto' },
        3: { cellWidth: 30 },
        4: { cellWidth: 20 },
        5: { cellWidth: 15, halign: 'center' }
      }
    });

    doc.save("study-schedule.pdf");
  };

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
        <div className="flex gap-3">
          <button 
            onClick={exportToICS}
            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-5 py-2.5 rounded-lg font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="uppercase tracking-wide text-xs">Export .ics</span>
          </button>
          <button 
            onClick={exportToPDF}
            className="bg-white hover:bg-gray-50 text-red-600 border border-gray-300 px-5 py-2.5 rounded-lg font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="uppercase tracking-wide text-xs">Export PDF</span>
          </button>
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
        <DnDCalendar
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
          resizable
          onEventDrop={onEventDrop}
          onEventResize={onEventResize}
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
