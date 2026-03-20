import React, { useState } from 'react';
import SmartPriorityEngine from './SmartPriorityEngine';
import ProgressTracking from './ProgressTracking';
import { sampleAssignments, sampleProjectsData, getProjectData } from './sampleData';

/**
 * NirwanDashboard - Integrated Component Demo
 * Shows both SmartPriorityEngine and ProgressTracking components
 * Can be used as a tab-based interface or integrated individually
 */
const NirwanDemo = () => {
  const [activeTab, setActiveTab] = useState('priority'); // 'priority' or 'tracking'
  const [selectedProject, setSelectedProject] = useState(1);

  const handleSwitchProject = (projectId) => {
    setSelectedProject(projectId);
  };

  const handleRecalculate = () => {
    console.log('Priority recalculated!');
    // Connect to your API here
  };

  const projectData = getProjectData(selectedProject);

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Sora:wght@400;500;600&display=swap');
      `}</style>

      {/* Tab Navigation */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-full mx-auto px-4 md:px-6">
          <div className="flex gap-0">
            <button
              onClick={() => setActiveTab('priority')}
              className={`px-6 py-4 font-semibold text-sm transition-colors duration-300 border-b-2 ${
                activeTab === 'priority'
                  ? 'text-green-600 border-green-600'
                  : 'text-gray-600 border-transparent hover:text-gray-800'
              }`}
            >
              Smart Priority Engine
            </button>
            <button
              onClick={() => setActiveTab('tracking')}
              className={`px-6 py-4 font-semibold text-sm transition-colors duration-300 border-b-2 ${
                activeTab === 'tracking'
                  ? 'text-green-600 border-green-600'
                  : 'text-gray-600 border-transparent hover:text-gray-800'
              }`}
            >
              Progress Tracking
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div>
        {activeTab === 'priority' && (
          <SmartPriorityEngine
            assignments={sampleAssignments}
            selectedProjectId={selectedProject}
            onSwitchProject={handleSwitchProject}
            onRecalculate={handleRecalculate}
          />
        )}

        {activeTab === 'tracking' && (
          <ProgressTracking
            data={projectData.progressData}
          />
        )}
      </div>
    </div>
  );
};

export default NirwanDemo;
