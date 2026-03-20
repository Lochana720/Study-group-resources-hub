// Sample data for Nirwan components
// Feel free to replace with API data from your backend

export const sampleAssignments = [
  {
    id: 1,
    name: 'SE Project',
    code: 'IT3030',
    icon: '✓',
    color: '#4CAF50',
    status: 'active',
  },
  {
    id: 2,
    name: 'Web Development',
    code: 'IT2020',
    icon: '🌐',
    color: '#66BB6A',
    status: 'active',
  },
  {
    id: 3,
    name: 'Database Systems',
    code: 'IT2015',
    icon: '📊',
    color: '#81C784',
    status: 'active',
  },
  {
    id: 4,
    name: 'AI & Machine Learning',
    code: 'IT3040',
    icon: '🤖',
    color: '#A5D6A7',
    status: 'active',
  },
];

export const sampleTasks = [
  {
    id: 1,
    name: 'Requirement Analysis',
    status: 'Completed',
    progress: 100,
    risk: 'none',
    importance: 9,
    workload: 5,
    deadline: new Date(Math.random() * Date.now()),
    completedAt: new Date(),
  },
  {
    id: 2,
    name: 'Database Design',
    status: 'In Progress',
    progress: 60,
    risk: 'high',
    importance: 8,
    workload: 7,
    deadline: new Date(),
    completedAt: null,
  },
  {
    id: 3,
    name: 'Backend Development',
    status: 'Pending',
    progress: 0,
    risk: 'none',
    importance: 8,
    workload: 9,
    deadline: new Date(),
    completedAt: null,
  },
  {
    id: 4,
    name: 'Frontend Development',
    status: 'Pending',
    progress: 0,
    risk: 'none',
    importance: 7,
    workload: 8,
    deadline: new Date(),
    completedAt: null,
  },
  {
    id: 5,
    name: 'Testing & Quality Assurance',
    status: 'Pending',
    progress: 0,
    risk: 'high',
    importance: 9,
    workload: 6,
    deadline: new Date(),
    completedAt: null,
  },
];

export const samplePriorityData = {
  priorityScore: 89,
  deadlineUrgency: 85,
  importanceLevel: 75,
  workloadSize: 70,
  lastUpdated: '2 hours ago',
};

export const sampleProgressData = {
  overallProgress: 65,
  onTimeCompletion: 'On Schedule',
  consistencyScore: 'Low',
  behaviorInsights: [
    {
      pattern: 'Often starts tasks close to the deadline',
      severity: 'green',
    },
    {
      pattern: 'Procrastinates frequently',
      severity: 'orange',
    },
    {
      pattern: 'Inconsistent work patterns',
      severity: 'orange',
    },
  ],
  skillSuggestions: [
    {
      title: 'Improve Time Management',
      icon: 'clock',
      desc: 'Improve your scheduling',
    },
    {
      title: 'Develop Research Skills',
      icon: 'search',
      desc: 'Enhance your research techniques',
    },
    {
      title: 'Strengthen Technical Skills',
      icon: 'code',
      desc: 'Boost your coding abilities',
    },
  ],
};

// Integration with multiple projects
export const sampleProjectsData = {
  1: {
    projectId: 1,
    name: 'SE Project',
    code: 'IT3030',
    tasks: sampleTasks,
    priorityData: samplePriorityData,
    progressData: {
      ...sampleProgressData,
      overallProgress: 65,
      consistencyScore: 'Low',
    },
  },
  2: {
    projectId: 2,
    name: 'Web Development',
    code: 'IT2020',
    tasks: [
      {
        id: 101,
        name: 'HTML & CSS Setup',
        status: 'Completed',
        progress: 100,
        risk: 'none',
        importance: 8,
        workload: 4,
      },
      {
        id: 102,
        name: 'React Components',
        status: 'In Progress',
        progress: 45,
        risk: 'none',
        importance: 9,
        workload: 8,
      },
      {
        id: 103,
        name: 'API Integration',
        status: 'Pending',
        progress: 0,
        risk: 'none',
        importance: 8,
        workload: 7,
      },
    ],
    priorityData: {
      priorityScore: 78,
      deadlineUrgency: 70,
      importanceLevel: 85,
      workloadSize: 75,
      lastUpdated: '4 hours ago',
    },
    progressData: {
      ...sampleProgressData,
      overallProgress: 48,
      consistencyScore: 'High',
    },
  },
  3: {
    projectId: 3,
    name: 'Database Systems',
    code: 'IT2015',
    tasks: [
      {
        id: 201,
        name: 'Schema Design',
        status: 'Completed',
        progress: 100,
        risk: 'none',
        importance: 9,
        workload: 6,
      },
      {
        id: 202,
        name: 'Query Optimization',
        status: 'Completed',
        progress: 100,
        risk: 'none',
        importance: 8,
        workload: 5,
      },
      {
        id: 203,
        name: 'Indexing Strategy',
        status: 'In Progress',
        progress: 70,
        risk: 'none',
        importance: 7,
        workload: 5,
      },
    ],
    priorityData: {
      priorityScore: 92,
      deadlineUrgency: 88,
      importanceLevel: 90,
      workloadSize: 65,
      lastUpdated: '1 hour ago',
    },
    progressData: {
      ...sampleProgressData,
      overallProgress: 90,
      consistencyScore: 'High',
    },
  },
};

// Export helper functions for integration
export const getProjectData = (projectId) => {
  return sampleProjectsData[projectId] || sampleProjectsData[1];
};

export const updateTaskProgress = (taskId, newProgress) => {
  const taskIndex = sampleTasks.findIndex(t => t.id === taskId);
  if (taskIndex !== -1) {
    sampleTasks[taskIndex].progress = Math.min(100, Math.max(0, newProgress));
    if (newProgress === 100) {
      sampleTasks[taskIndex].status = 'Completed';
      sampleTasks[taskIndex].completedAt = new Date();
    }
  }
  return sampleTasks[taskIndex];
};

export const recalculatePriority = () => {
  // Simulate API call to backend for priority recalculation
  const completedCount = sampleTasks.filter(t => t.status === 'Completed').length;
  const inProgressCount = sampleTasks.filter(t => t.status === 'In Progress').length;
  const totalTasks = sampleTasks.length;

  const baseScore = (completedCount / totalTasks) * 100;
  const urgencyBoost = inProgressCount > 0 ? 20 : 0;

  return {
    priorityScore: Math.round(Math.min(100, baseScore + urgencyBoost)),
    deadlineUrgency: Math.round(70 + Math.random() * 30),
    importanceLevel: Math.round(70 + Math.random() * 25),
    workloadSize: Math.round(60 + Math.random() * 35),
    lastUpdated: 'just now',
  };
};
