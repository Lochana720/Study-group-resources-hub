import cron from 'node-cron';
import GroupTask from '../models/GroupTask.js';
import Notification from '../models/Notification.js';
import sgMail from '@sendgrid/mail';
import Group from '../models/Group.js';
import User from '../models/User.js';
import Assignment from '../models/Assignment.js';
import CalendarTask from '../models/CalendarTask.js';
import { prioritizeSortAssignments } from '../services/priorityService.js';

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

      // --- 1b. INDIVIDUAL ASSIGNMENT REMINDERS ---
      const upcomingAssignments = await Assignment.find({
        status: { $ne: 'Completed' },
        deadline: { $gte: now, $lte: next24h },
        reminderSent: false,
        userId: { $exists: true }
      }).populate('userId');

      for (const assignment of upcomingAssignments) {
        if (!assignment.userId) continue;

        await Notification.create({
          userId: assignment.userId._id,
          title: 'Assignment Due Soon',
          message: `Your assignment "${assignment.title}" is due in less than 24 hours.`,
          type: 'Task'
        });

        if (process.env.SENDGRID_API_KEY && assignment.userId.email) {
          const msg = {
            to: assignment.userId.email,
            from: process.env.EMAIL_FROM || 'noreply@unitask.com',
            subject: `Assignment Reminder: ${assignment.title}`,
            text: `Hi ${assignment.userId.name},\nYour assignment "${assignment.title}" for ${assignment.course} is due by ${new Date(assignment.deadline).toLocaleString()}.\n\nStay focused!`,
          };
          try {
            await sgMail.send(msg);
          } catch(e) {
            console.error('Failed to send assignment email:', e.message);
          }
        }

        assignment.reminderSent = true;
        await assignment.save();
      }

      // --- 1c. CALENDAR TASK REMINDERS ---
      const upcomingCalendarTasks = await CalendarTask.find({
        status: { $ne: 'Done' },
        date: { $gte: now, $lte: next24h },
        reminderSent: false,
        userId: { $exists: true }
      }).populate('userId');

      for (const cTask of upcomingCalendarTasks) {
        if (!cTask.userId) continue;

        await Notification.create({
          userId: cTask.userId._id,
          title: `${cTask.type.toUpperCase()} Reminder`,
          message: `You have a ${cTask.type} "${cTask.title}" starting at ${cTask.startTime} today.`,
          type: 'Task'
        });

        if (process.env.SENDGRID_API_KEY && cTask.userId.email) {
          const msg = {
            to: cTask.userId.email,
            from: process.env.EMAIL_FROM || 'noreply@unitask.com',
            subject: `Event Reminder: ${cTask.title}`,
            text: `Hi ${cTask.userId.name},\nThis is a reminder for your ${cTask.type}: "${cTask.title}" scheduled for ${new Date(cTask.date).toLocaleDateString()} at ${cTask.startTime}.\n\nLocation/Module: ${cTask.subjectModule || 'Not specified'}`,
          };
          try {
            await sgMail.send(msg);
          } catch(e) {
            console.error('Failed to send calendar task email:', e.message);
          }
        }

        cTask.reminderSent = true;
        await cTask.save();
      }

      // --- 1d. CRITICAL PRIORITY ALERTS (New) ---
      // For tasks that are 'Critical' according to the priority algorithm, even if not due in 24h
      // We check weekly for these or daily. Let's do daily (every hour but only send once).
      const allActiveAssignments = await Assignment.find({
        status: 'Active',
        reminderSent: false // Reuse flag or add a new one? Let's use a dynamic check maybe.
      }).populate('userId').lean();

      if (allActiveAssignments.length > 0) {
        // Group by user to run the priority algorithm per user
        const userGroups = allActiveAssignments.reduce((acc, current) => {
          const uid = current.userId?._id?.toString();
          if (uid) {
            if (!acc[uid]) acc[uid] = [];
            acc[uid].push(current);
          }
          return acc;
        }, {});

        for (const uid in userGroups) {
          const prioritized = prioritizeSortAssignments(userGroups[uid]);
          const criticalTasks = prioritized.filter(t => t.priorityBand === 'Critical');

          for (const task of criticalTasks) {
            // Only send if due within 7 days and not already reminded
            const daysToDeadline = (new Date(task.deadline) - now) / (1000 * 60 * 60 * 24);
            if (daysToDeadline <= 7) {
              await Notification.create({
                userId: uid,
                title: 'Critical Priority Alert',
                message: `Task "${task.title}" is marked as CRITICAL priority. You should start working on it immediately.`,
                type: 'Task'
              });
              
              const originalTask = await Assignment.findById(task._id);
              if (originalTask) {
                originalTask.reminderSent = true;
                await originalTask.save();
              }
            }
          }
        }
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
