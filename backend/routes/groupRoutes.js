import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { protect } from '../middleware/authMiddleware.js';

import {
  createGroup,
  getMyGroups,
  getGroupById,
  inviteMember,
  removeMember,
  leaveGroup,
  deleteGroup,
  searchUsers,
  generateInviteCode,
  revokeInviteCode,
  joinGroupByCode
} from '../controllers/groupController.js';

import {
  createTask,
  getGroupTasks,
  updateTaskStatus,
  updateTask,
  deleteTask,
  addComment,
  uploadAttachment,
  getBurndownData
} from '../controllers/groupTaskController.js';

import { prioritizeTasks } from '../controllers/aiGroupController.js';

import {
  uploadResource,
  getResources,
  deleteResource
} from '../controllers/resourceController.js';

import {
  getGroupContributions,
  getGroupActivity
} from '../controllers/contributionController.js';

const router = express.Router();

// Multer Configuration (Move to middleware if preferred, kept here for route integration)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/msword',
    'application/vnd.ms-excel',
    'application/vnd.ms-powerpoint',
    'text/plain',
    'text/csv',
    'application/zip',
    'application/x-zip-compressed'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Supported: PDF, Images (JPG, PNG, GIF), Office (DOCX, PPTX, XLSX, DOC, PPT, XLS), Text, CSV, and ZIP.'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter
});

// Group Routes
router.route('/')
  .post(protect, createGroup)
  .get(protect, getMyGroups);

router.get('/search-users', protect, searchUsers);
router.post('/join-by-code', protect, joinGroupByCode);

router.route('/:id')
  .get(protect, getGroupById)
  .delete(protect, deleteGroup);

router.post('/:id/invite', protect, inviteMember);
router.route('/:id/invite-code')
  .post(protect, generateInviteCode)
  .delete(protect, revokeInviteCode);
router.delete('/:id/members/:userId', protect, removeMember);
router.delete('/:id/leave', protect, leaveGroup);

// Task Routes
router.route('/:id/tasks')
  .post(protect, createTask)
  .get(protect, getGroupTasks);

router.route('/:id/tasks/:taskId')
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router.post('/:id/tasks/prioritize', protect, prioritizeTasks);
router.post('/:id/tasks/:taskId/comments', protect, addComment);
router.post('/:id/tasks/:taskId/attachments', protect, upload.single('file'), uploadAttachment);

router.patch('/:id/tasks/:taskId/status', protect, updateTaskStatus);

// Analytics Routes
router.get('/:id/analytics/burndown', protect, getBurndownData);

// Resource Routes
router.route('/:id/resources')
  .post(protect, upload.single('file'), uploadResource)
  .get(protect, getResources);

router.delete('/:id/resources/:resourceId', protect, deleteResource);

// Contribution & Activity Routes
router.get('/:id/contributions', protect, getGroupContributions);
router.get('/:id/activity', protect, getGroupActivity);

export default router;
