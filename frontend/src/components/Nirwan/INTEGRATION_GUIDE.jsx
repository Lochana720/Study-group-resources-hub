// INTEGRATION EXAMPLES
// Use these examples to integrate Nirwan components into your UniTask application

import React, { useState, useEffect } from 'react';
import SmartPriorityEngine from './Nirwan/SmartPriorityEngine';
import ProgressTracking from './Nirwan/ProgressTracking';
import NirwanDemo from './Nirwan/NirwanDemo';

/**
 * OPTION 1: Use the Demo Component (Recommended for Quick Integration)
 * This includes both components with tab navigation
 */
export const IntegrateNirwanDemo = () => {
  return (
    <div>
      <NirwanDemo />
    </div>
  );
};

/**
 * OPTION 2: Use Components Separately
 * More control over layout and data management
 */
export const IntegrateSeparateComponents = () => {
  const [selectedProject, setSelectedProject] = useState(1);
  const [projectData, setProjectData] = useState(null);

  // Simulate fetching data from backend
  useEffect(() => {
    // Replace with your API call
    // const fetchData = async () => {
    //   const response = await fetch(`/api/projects/${selectedProject}`);
    //   const data = await response.json();
    //   setProjectData(data);
    // };
    // fetchData();
  }, [selectedProject]);

  return (
    <div className="space-y-8">
      {/* Priority Engine */}
      <section>
        <SmartPriorityEngine
          selectedProjectId={selectedProject}
          onSwitchProject={setSelectedProject}
          onRecalculate={() => console.log('Recalculating priority...')}
        />
      </section>

      {/* Divider */}
      <div className="h-px bg-gray-200 my-8" />

      {/* Progress Tracking */}
      <section>
        <ProgressTracking />
      </section>
    </div>
  );
};

/**
 * OPTION 3: Integrate with Your App.jsx
 * Add to your main router
 */
export const AppIntegrationExample = () => {
  return (
    <div className="app">
      {/* Your existing components */}
      {/* <Header /> */}
      {/* <NavBar /> */}

      {/* Add Nirwan */}
      <NirwanDemo />

      {/* <Footer /> */}
    </div>
  );
};

/**
 * OPTION 4: Custom Layout with State Management
 * Full control example
 */
export const AdvancedIntegration = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedProject, setSelectedProject] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch assignments on mount
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        // Replace with your API endpoint
        // const response = await fetch('/api/assignments');
        // const data = await response.json();
        // setAssignments(data);

        // For now, use sample data
        const { sampleAssignments } = await import('./Nirwan/sampleData');
        setAssignments(sampleAssignments);
      } catch (error) {
        console.error('Error fetching assignments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const handleSwitchProject = (projectId) => {
    setSelectedProject(projectId);
    // Optionally fetch new data
    console.log('Switched to project:', projectId);
  };

  const handleRecalculate = async () => {
    try {
      // const response = await fetch('/api/priority/recalculate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ projectId: selectedProject })
      // });
      // const newData = await response.json();
      
      console.log('Priority recalculated');
    } catch (error) {
      console.error('Recalculation error:', error);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <SmartPriorityEngine
      assignments={assignments}
      selectedProjectId={selectedProject}
      onSwitchProject={handleSwitchProject}
      onRecalculate={handleRecalculate}
    />
  );
};

/**
 * INTEGRATION CHECKLIST
 * 
 * ✅ Copy Nirwan folder to frontend/src/components/
 * ✅ Install dependencies: npm install lucide-react (if not installed)
 * ✅ Import components where needed
 * ✅ Connect sample data to your backend API
 * ✅ Test responsive design on mobile/tablet/desktop
 * ✅ Integrate with existing authentication (if needed)
 * ✅ Add error handling for API calls
 * ✅ Style any wrapper components as needed
 * 
 * DATABASE/API REQUIREMENTS
 * 
 * You'll need these endpoints on your backend:
 * - GET /api/assignments - List all assignments
 * - GET /api/assignments/:id - Get assignment details
 * - GET /api/projects/:id - Get project with tasks
 * - POST /api/priority/recalculate - Recalculate priority
 * - PUT /api/tasks/:id - Update task progress
 * - GET /api/progress/:userId - Get progress data
 * 
 * SAMPLE DATA TRANSFORMATION
 * 
 * When connecting to your backend, transform the API response to match:
 * 
 * Assignment: {
 *   id, name, code, icon, color, status
 * }
 * 
 * Task: {
 *   id, name, status, progress, risk, importance, workload, deadline
 * }
 * 
 * PriorityData: {
 *   priorityScore, deadlineUrgency, importanceLevel, workloadSize, lastUpdated
 * }
 * 
 * ProgressData: {
 *   overallProgress, onTimeCompletion, consistencyScore, 
 *   behaviorInsights, skillSuggestions
 * }
 */

export default NirwanDemo;
