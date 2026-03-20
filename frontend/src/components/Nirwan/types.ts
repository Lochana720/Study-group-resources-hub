// TypeScript Type Definitions for Nirwan Components
// Use these if you want TypeScript support

export interface Assignment {
  id: number;
  name: string;
  code: string;
  icon: string;
  color: string;
  status: 'active' | 'inactive' | 'completed';
}

export interface Task {
  id: number;
  name: string;
  status: 'Completed' | 'In Progress' | 'Pending' | 'At Risk';
  progress: number; // 0-100
  risk: 'none' | 'medium' | 'high';
  importance: number; // 1-10
  workload: number; // 1-10
  deadline?: Date;
  completedAt?: Date | null;
}

export interface PriorityScoreData {
  priorityScore: number; // 0-100
  deadlineUrgency: number; // 0-100
  importanceLevel: number; // 0-100
  workloadSize: number; // 0-100
  lastUpdated: string; // e.g., "2 hours ago"
}

export interface BehaviorInsight {
  pattern: string;
  severity: 'green' | 'orange' | 'red';
}

export interface SkillSuggestion {
  title: string;
  icon: 'clock' | 'search' | 'code';
  desc: string;
}

export interface ProgressTrackingData {
  overallProgress: number; // 0-100
  onTimeCompletion: 'On Schedule' | 'Late';
  consistencyScore: 'High' | 'Low';
  behaviorInsights: BehaviorInsight[];
  skillSuggestions: SkillSuggestion[];
}

export interface ProjectData {
  projectId: number;
  name: string;
  code: string;
  tasks: Task[];
  priorityData: PriorityScoreData;
  progressData: ProgressTrackingData;
}

// Component Props
export interface SmartPriorityEngineProps {
  assignments?: Assignment[];
  selectedProjectId?: number;
  onSwitchProject?: (projectId: number) => void;
  onRecalculate?: () => void;
}

export interface ProgressTrackingProps {
  data?: ProgressTrackingData;
}

// API Response Types
export interface AssignmentResponse {
  success: boolean;
  data: Assignment[];
}

export interface ProjectResponse {
  success: boolean;
  data: ProjectData;
}

export interface PriorityRecalculateResponse {
  success: boolean;
  data: PriorityScoreData;
}

export interface ProgressResponse {
  success: boolean;
  data: ProgressTrackingData;
}

// Utility Types
export type TaskStatus = Task['status'];
export type RiskLevel = Task['risk'];
export type SeverityLevel = BehaviorInsight['severity'];
export type IconType = SkillSuggestion['icon'];
export type CompletionStatus = ProgressTrackingData['onTimeCompletion'];
export type ConsistencyType = ProgressTrackingData['consistencyScore'];
