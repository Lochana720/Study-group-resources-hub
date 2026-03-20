# Nirwan - Smart Priority & Tracking System

Production-ready React components for UniTask academic planning system. Built with React hooks, Tailwind CSS, and Lucide icons.

## 📦 Components

### 1. SmartPriorityEngine
Automatically analyzes student assignments and generates AI-based priority lists. Dynamically ranks tasks based on deadline, importance, and workload.

**Features:**
- 📊 Interactive assignment sidebar with project switching
- 📈 Real-time priority scoring with visual gauges
- ⏳ Animated progress bars for task breakdown
- 🔔 Smart notification system for urgent tasks
- 🎯 AI-powered priority insights
- 📱 Fully responsive design (mobile → desktop)
- ✨ Smooth animations and transitions

### 2. ProgressTracking
Tracks assignment progress in real-time and analyzes work habits/patterns with skill improvement suggestions.

**Features:**
- 📊 Performance metrics dashboard (3 cards)
- 💡 Behavior insights with color-coded severity
- 🎓 Skill improvement suggestions
- 📈 Animated circular progress indicators
- 🎨 Visual status indicators
- 📱 Fully responsive design
- ✨ Staggered animations on load

## 🚀 Quick Start

### Installation
The components are already created in your project:
```
frontend/src/components/Nirwan/
├── SmartPriorityEngine.jsx      # Priority engine component
├── ProgressTracking.jsx          # Progress tracking component
├── NirwanDemo.jsx                # Demo with tab navigation
├── sampleData.js                 # Sample data & helpers
└── index.js                      # Exports
```

### Basic Usage

#### Import the components:
```jsx
import SmartPriorityEngine from './components/Nirwan/SmartPriorityEngine';
import ProgressTracking from './components/Nirwan/ProgressTracking';
```

#### Use Smart Priority Engine:
```jsx
<SmartPriorityEngine
  assignments={assignmentsArray}
  selectedProjectId={1}
  onSwitchProject={(projectId) => console.log('Switched to', projectId)}
  onRecalculate={() => console.log('Recalculating priority...')}
/>
```

#### Use Progress Tracking:
```jsx
<ProgressTracking
  data={{
    overallProgress: 65,
    onTimeCompletion: 'On Schedule',
    consistencyScore: 'Low',
    behaviorInsights: [...],
    skillSuggestions: [...],
  }}
/>
```

#### Use Demo Component (with tabs):
```jsx
import NirwanDemo from './components/Nirwan/NirwanDemo';

<NirwanDemo />
```

## 📋 Props Reference

### SmartPriorityEngine Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `assignments` | Array | sampleAssignments | Array of assignment objects |
| `selectedProjectId` | Number | 1 | Currently selected project ID |
| `onSwitchProject` | Function | () => {} | Callback when project is switched |
| `onRecalculate` | Function | () => {} | Callback when recalculate is clicked |

**Assignment Object:**
```javascript
{
  id: 1,
  name: "SE Project",
  code: "IT3030",
  icon: "✓",
  color: "#4CAF50",
  status: "active"
}
```

**Task Object:**
```javascript
{
  id: 1,
  name: "Requirement Analysis",
  status: "Completed", // or "In Progress", "Pending"
  progress: 100, // 0-100
  risk: "none", // or "medium", "high"
  importance: 9, // 1-10
  workload: 5, // 1-10
}
```

### ProgressTracking Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | Object | sampleProgressData | Progress data object |

**Progress Data Object:**
```javascript
{
  overallProgress: 65, // 0-100
  onTimeCompletion: "On Schedule", // or "Late"
  consistencyScore: "Low", // or "High"
  behaviorInsights: [
    { 
      pattern: "Often starts tasks close to deadline", 
      severity: "green" // or "orange", "red"
    },
    ...
  ],
  skillSuggestions: [
    { 
      title: "Improve Time Management", 
      icon: "clock", // or "search", "code"
      desc: "Improve your scheduling" 
    },
    ...
  ]
}
```

## 🎨 Color Palette

| Purpose | Color | Hex |
|---------|-------|-----|
| Primary | Green | #4CAF50 |
| Secondary | Light Green | #66BB6A |
| Success | Green | #4CAF50 |
| Warning | Orange | #FF9800 |
| Danger | Red | #F44336 |
| Info | Blue | #2196F3 |
| Text Primary | Dark Slate | #2D3436 |
| Text Secondary | Gray | #6B7280 |

## ✨ Animations

All animations are CSS-based for optimal performance:

- **Pulse Animation**: 3s ease-in-out on priority circle
- **Badge Pulse**: 2s ease-in-out on "At Risk" badges
- **Progress Fill**: 0.6s cubic-bezier animation
- **Slide Down**: 0.4s notification animation
- **Hover Effects**: 0.3s smooth transitions
- **Card Lift**: translateY(-4px) on hover

## 📱 Responsive Breakpoints

| Breakpoint | Width | Layout |
|-----------|-------|--------|
| Mobile | 375px | Single column |
| Tablet | 768px | Two columns |
| Desktop | 1024px+ | Multi-column grid |

Uses Tailwind CSS: `md:`, `lg:`, `xl:` classes

## 🔌 Integration with Backend

### Connect to API:

```jsx
// Example: Feching real data
useEffect(() => {
  const fetchAssignments = async () => {
    const response = await fetch('/api/assignments');
    const data = await response.json();
    setAssignments(data);
  };
  fetchAssignments();
}, []);
```

### Handle Priority Recalculation:

```jsx
const handleRecalculate = async () => {
  try {
    const response = await fetch('/api/priority/recalculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: selectedProject })
    });
    const newPriorities = await response.json();
    setTasks(newPriorities);
  } catch (error) {
    console.error('Recalculation failed:', error);
  }
};
```

## 🛠️ Customization

### Change Colors
Modify the color values in the component files or override with Tailwind classes:

```jsx
// In SmartPriorityEngine
className="bg-green-500" // Change to desired color
```

### Modify Animations
Edit animation timings in the `<style>` tag:

```css
@keyframes pulse-smooth {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.05);
  }
}
```

### Add More Assignments
Pass custom assignments array:

```jsx
const myAssignments = [
  { id: 1, name: "Project 1", code: "CS1001", icon: "📚", color: "#4CAF50", status: "active" },
  // ... more assignments
];

<SmartPriorityEngine assignments={myAssignments} />
```

## 🔗 Dependencies

- **React** (^18.0.0) - For component structure and hooks
- **Lucide React** (^0.x.x) - For icons
- **Tailwind CSS** (^3.0.0) - For styling

No additional UI libraries required!

## 📊 Sample Data Files

All sample data is included in `sampleData.js`:

- `sampleAssignments` - 4 assignments
- `sampleTasks` - 5 tasks with various statuses
- `samplePriorityData` - Priority metrics
- `sampleProgressData` - Progress tracking data
- `sampleProjectsData` - Multi-project data
- Helper functions: `getProjectData()`, `updateTaskProgress()`, `recalculatePriority()`

## 🎯 Use Cases

1. **Student Dashboard** - Replace default dashboard with priority engine
2. **Assignment Tracking** - Monitor multiple projects simultaneously
3. **Performance Analytics** - Analyze work patterns and suggest improvements
4. **Deadline Management** - Get alerts for urgent tasks
5. **Workload Planning** - Visualize and balance workload across projects

## 🐛 Troubleshooting

### Icons not showing?
Ensure Lucide React is installed:
```bash
npm install lucide-react
```

### Styles not applying?
Check that Tailwind CSS is properly configured in your project.

### Animations not smooth?
Ensure your browser supports CSS animations. Test in Chrome, Firefox, or Safari.

## 📝 License

Part of UniTask Academic Planning System - Internal Use

## 🤝 Integration Notes

- Components are **fully self-contained** with all CSS included
- Ready for **production deployment**
- Compatible with **existing UniTask components** (Mirandu, Chandira)
- Can be used **individually** or in the demo tab interface
- All data is **sample data** - connect to your backend for real data
- Supports **real-time updates** via props

## 🚀 Next Steps

1. **Connect to Backend**: Replace sample data with API calls
2. **Add Notifications**: Integrate your notification service
3. **Enable Exports**: Add CSV/PDF export functionality
4. **Dark Mode**: Add theme toggle (CSS variables)
5. **Drag & Drop**: Add task reordering capability

Enjoy building with Nirwan! 🎓
