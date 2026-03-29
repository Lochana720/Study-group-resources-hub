import cron from 'node-cron';
import GroupTask from '../models/GroupTask.js';
import Notification from '../models/Notification.js';
import sgMail from '@sendgrid/mail';
import Group from '../models/Group.js';
import User from '../models/User.js';

// Setup SendGrid if API key exists
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export const initTaskCronJobs = () => {
  // Run every hour to check for 24-hour reminders and recurrences
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Running Task Cron Job: Checking reminders and recurrences...');
      
      const now = new Date();
      const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // --- 1. REMINDERS ---
      // Find tasks due within 24 hours, not done, and reminder not sent
      const upcomingTasks = await GroupTask.find({
        status: { $ne: 'Done' },
        dueDate: { $gte: now, $lte: next24h },
        reminderSent: false,
        assignedTo: { $exists: true }
      }).populate('assignedTo').populate('group');

      for (const task of upcomingTasks) {
        if (!task.assignedTo || !task.group) continue;

        // Create in-app notification
        await Notification.create({
          userId: task.assignedTo._id,
          message: `Reminder: Task "${task.title}" in group "${task.group.name}" is due in less than 24 hours.`,
          groupId: task.group._id,
          type: 'Task'
        });

        // Optionally send Email if configured
        if (process.env.SENDGRID_API_KEY && task.assignedTo.email) {
          const msg = {
            to: task.assignedTo.email,
            from: process.env.EMAIL_FROM || 'noreply@unitask.com',
            subject: `Task Reminder: ${task.title}`,
            text: `Hi ${task.assignedTo.name},\nThis is a friendly reminder that your task "${task.title}" is due by ${new Date(task.dueDate).toLocaleString()}.\n\nGood luck!`,
          };
          try {
            await sgMail.send(msg);
          } catch(e) {
            console.error('Failed to send reminder email:', e.message);
          }
        }

        task.reminderSent = true;
        await task.save();
      }

      // --- 2. RECURRENCES ---
      // For tasks that are 'Done', have a recurrence pattern, and were completed recently (avoid massive duplication)
      // Check last completed date maybe, but GroupTask sets completedAt. If completedAt is populated, we generate the next.
      const recurringTasks = await GroupTask.find({
        status: 'Done',
        recurrence: { $in: ['daily', 'weekly', 'monthly'] },
        // To prevent infinite duplication if already duplicated, we could add a `nextInstanceCreated: boolean`
        // or check if there's an active task with the same title.
        // For simplicity, we create a new task and remove recurrence from the current one (so it doesn't repeat again).
      });

      for (const task of recurringTasks) {
        // Calculate next due date
        let nextDue = new Date(task.dueDate || new Date());
        if (task.recurrence === 'daily') nextDue.setDate(nextDue.getDate() + 1);
        else if (task.recurrence === 'weekly') nextDue.setDate(nextDue.getDate() + 7);
        else if (task.recurrence === 'monthly') nextDue.setMonth(nextDue.getMonth() + 1);

        // Cache recurrence type
        const currentRecurrence = task.recurrence;
        
        // Turn OFF recurrence on the old completed task
        task.recurrence = 'none';
        await task.save();

        // Create the new recurrent task
        await GroupTask.create({
          group: task.group,
          title: task.title,
          description: task.description,
          assignedTo: task.assignedTo,
          priority: task.priority,
          dueDate: nextDue,
          estimatedHours: task.estimatedHours,
          recurrence: currentRecurrence, // Set the same recurrence on the NEW task
          subtasks: task.subtasks.map(s => ({ title: s.title, completed: false })), // Reset subtasks
          createdBy: task.createdBy
        });
      }
      
    } catch (error) {
      console.error('Task Cron Job Error:', error);
    }
  });

  console.log('Task cron jobs initialized.');
};
