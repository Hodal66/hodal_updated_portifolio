import express from 'express';
import * as messageController from '../../controllers/message.controller';
import { auth, authorize } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { upload } from '../../middlewares/upload';
import rateLimit from 'express-rate-limit';
// Add validation schemas here if needed

const router = express.Router();

/**
 * Public Routes
 */
// Each message triggers an email to the address the visitor typed, so cap it per IP.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { code: 429, message: 'Too many messages from this connection. Please try again in an hour, or email me directly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/contact', contactLimiter, messageController.submitContact);

/**
 * Authenticated User/Admin Routes
 */
router.use(auth);

// Inbox/Conversations
router.get('/conversations', messageController.getInboxes);
router.post('/conversations', messageController.startConversation);
router.get('/conversations/:conversationId', messageController.getConversationDetails);
router.patch('/conversations/:conversationId/read', messageController.markAsRead);
router.post('/send', messageController.sendNewMessage);
router.post('/upload', upload.single('file'), messageController.uploadFile);

/**
 * Admin Dedicated Routes
 */
router.get('/admin/contact-messages', authorize('admin'), messageController.getAdminContactMessages);
router.patch('/admin/contact-messages/:id', authorize('admin'), messageController.updateContactStatus);

export default router;
