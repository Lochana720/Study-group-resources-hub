import React, { useState, useEffect } from 'react';

const AddTaskModal = ({ isOpen, onClose }) => {
  const initialFormState = {
    title: '',
    subject: '',
    date: '',
    startTime: '',
    endTime: '',
    estimatedHours: '',
    priority: '',
    status: ''
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormState);
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = "Title is required (minimum 3 characters)";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title is required (minimum 3 characters)";
    }

    // Subject validation
    if (!formData.subject) {
      newErrors.subject = "Please select a subject";
    }

    // Date validation
    if (!formData.date) {
      newErrors.date = "Date cannot be in the past";
    } else {
      const selectedDate = new Date(formData.date);
      if (selectedDate < today) {
        newErrors.date = "Date cannot be in the past";
      }
    }

    // Start Time validation
    if (!formData.startTime) {
      newErrors.startTime = "Start time is required";
    }

    // End Time validation
    if (!formData.endTime) {
      newErrors.endTime = "End time must be after start time";
    } else if (formData.startTime && formData.endTime <= formData.startTime) {
      newErrors.endTime = "End time must be after start time";
    }

    // Estimated Hours validation
    if (!formData.estimatedHours) {
      newErrors.estimatedHours = "Hours must be between 0.5 and 8";
    } else {
      const hours = parseFloat(formData.estimatedHours);
      if (hours < 0.5 || hours > 8) {
        newErrors.estimatedHours = "Hours must be between 0.5 and 8";
      }
    }

    // Priority validation
    if (!formData.priority) {
      newErrors.priority = "Please select a priority level";
    }

    // Status validation
    if (!formData.status) {
      newErrors.status = "Please select a status";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      console.log('Form submitted:', formData);
      // Here you would typically call an API
      onClose();
    }
  };

  const handleFillDemoData = () => {
    setFormData({
      title: 'Database Assignment Study Session',
      subject: 'Database Management Systems',
      date: '2026-03-25',
      startTime: '09:00',
      endTime: '11:00',
      estimatedHours: '2',
      priority: 'High',
      status: 'Pending'
    });
    setErrors({});
  };

  const getInputClasses = (fieldName) => {
    const baseClasses = "mt-1 block w-full rounded-md shadow-sm focus:ring-blue-500 p-2 border transition-colors";
    const errorClasses = errors[fieldName] 
      ? "border-red-500 focus:border-red-500 ring-1 ring-red-500" 
      : "border-gray-300 focus:border-blue-500";
    return `${baseClasses} ${errorClasses}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md transform transition-all max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Add New Task</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-6">
          <button 
            type="button"
            onClick={handleFillDemoData}
            className="w-full py-2 px-4 bg-purple-100 text-purple-700 rounded-lg font-semibold hover:bg-purple-200 transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Fill Demo Data</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input 
              type="text" 
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className={getInputClasses('title')} 
              placeholder="Task title" 
            />
            {errors.title && <p className="mt-1 text-xs text-red-600 font-medium">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Subject / Module</label>
            <select 
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              className={getInputClasses('subject')}
            >
              <option value="">Select a subject</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Physics">Physics</option>
              <option value="Database Management Systems">Database Management Systems</option>
              <option value="Other">Other</option>
            </select>
            {errors.subject && <p className="mt-1 text-xs text-red-600 font-medium">{errors.subject}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className={getInputClasses('date')} 
              />
              {errors.date && <p className="mt-1 text-xs text-red-600 font-medium">{errors.date}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Est. Hours</label>
              <input 
                type="number" 
                name="estimatedHours"
                step="0.5"
                value={formData.estimatedHours}
                onChange={handleInputChange}
                className={getInputClasses('estimatedHours')} 
                placeholder="2" 
              />
              {errors.estimatedHours && <p className="mt-1 text-xs text-red-600 font-medium">{errors.estimatedHours}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Start Time</label>
              <input 
                type="time" 
                name="startTime"
                value={formData.startTime}
                onChange={handleInputChange}
                className={getInputClasses('startTime')} 
              />
              {errors.startTime && <p className="mt-1 text-xs text-red-600 font-medium">{errors.startTime}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End Time</label>
              <input 
                type="time" 
                name="endTime"
                value={formData.endTime}
                onChange={handleInputChange}
                className={getInputClasses('endTime')} 
              />
              {errors.endTime && <p className="mt-1 text-xs text-red-600 font-medium">{errors.endTime}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Priority</label>
              <select 
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className={getInputClasses('priority')}
              >
                <option value="">Select priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              {errors.priority && <p className="mt-1 text-xs text-red-600 font-medium">{errors.priority}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select 
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className={getInputClasses('status')}
              >
                <option value="">Select status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
              {errors.status && <p className="mt-1 text-xs text-red-600 font-medium">{errors.status}</p>}
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
            >
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;
