import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getMyNotifications,
  markAllRead,
  getUnreadCount
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/', protect, getMyNotifications);
router.patch('/mark-read', protect, markAllRead);
router.get('/unread-count', protect, getUnreadCount);

export default router;
