const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { DjangoNotification, DjangoContactMessage, DjangoUser } = require('../models');
const { Op } = require('sequelize');

// ============================================================================
// NOTIFICATIONS
// ============================================================================

// GET /api/comms/notifications - Get user's notifications
router.get('/notifications', requireAuth, async (req, res) => {
    try {
        const { is_read, notification_type, limit = 50, offset = 0 } = req.query;

        let where = { recipient_id: req.user.userId };

        if (is_read !== undefined) {
            where.is_read = is_read === 'true';
        }

        if (notification_type) {
            where.notification_type = notification_type;
        }

        const notifications = await DjangoNotification.findAll({
            where,
            include: [{ model: DjangoUser, as: 'recipient', attributes: ['id', 'username', 'email'] }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']],
        });

        const total = await DjangoNotification.count({ where });

        const unreadCount = await DjangoNotification.count({
            where: { recipient_id: req.user.userId, is_read: false },
        });

        res.json({
            notifications,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
            unreadCount,
        });
    } catch (error) {
        console.error('List Notifications Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/comms/notifications/:id - Get notification by ID
router.get('/notifications/:id', requireAuth, async (req, res) => {
    try {
        const notification = await DjangoNotification.findByPk(req.params.id, {
            include: [{ model: DjangoUser, as: 'recipient' }],
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        // Only allow user to view their own notifications
        if (notification.recipient_id !== req.user.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        res.json(notification);
    } catch (error) {
        console.error('Get Notification Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/comms/notifications - Create notification (admin only)
router.post('/notifications', requireAuth, async (req, res) => {
    try {
        const {
            recipient_id,
            notification_type,
            title,
            message,
            action_url,
            related_object_type,
            related_object_id,
        } = req.body;

        const notification = await DjangoNotification.create({
            recipient_id,
            notification_type,
            title,
            message,
            action_url,
            related_object_type,
            related_object_id,
            is_read: false,
        });

        res.status(201).json(notification);
    } catch (error) {
        console.error('Create Notification Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/comms/notifications/:id/read - Mark notification as read
router.patch('/notifications/:id/read', requireAuth, async (req, res) => {
    try {
        const notification = await DjangoNotification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        if (notification.recipient_id !== req.user.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await notification.update({
            is_read: true,
            read_at: new Date(),
        });

        res.json(notification);
    } catch (error) {
        console.error('Mark Notification Read Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/comms/notifications/mark-all-read - Mark all as read
router.patch('/notifications/mark-all-read', requireAuth, async (req, res) => {
    try {
        await DjangoNotification.update(
            { is_read: true, read_at: new Date() },
            { where: { recipient_id: req.user.userId, is_read: false } }
        );

        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Mark All Read Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/comms/notifications/:id - Delete notification
router.delete('/notifications/:id', requireAuth, async (req, res) => {
    try {
        const notification = await DjangoNotification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        if (notification.recipient_id !== req.user.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await notification.destroy();

        res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('Delete Notification Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// CONTACT MESSAGES
// ============================================================================

// GET /api/comms/contact-messages - List contact messages (admin)
router.get('/contact-messages', requireAuth, async (req, res) => {
    try {
        const { status, message_type, search, limit = 50, offset = 0 } = req.query;

        let where = {};

        if (status) {
            where.status = status;
        }

        if (message_type) {
            where.message_type = message_type;
        }

        if (search) {
            where[Op.or] = [
                { sender_name: { [Op.like]: `%${search}%` } },
                { sender_email: { [Op.like]: `%${search}%` } },
                { subject: { [Op.like]: `%${search}%` } },
            ];
        }

        const messages = await DjangoContactMessage.findAll({
            where,
            include: [{ model: DjangoUser, as: 'assigned_to', attributes: ['id', 'username', 'email'] }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']],
        });

        const total = await DjangoContactMessage.count({ where });

        res.json({
            messages,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Contact Messages Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/comms/contact-messages/:id - Get contact message by ID
router.get('/contact-messages/:id', requireAuth, async (req, res) => {
    try {
        const message = await DjangoContactMessage.findByPk(req.params.id, {
            include: [{ model: DjangoUser, as: 'assigned_to' }],
        });

        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        // Auto-mark as viewed
        if (message.status === 'NEW') {
            await message.update({ status: 'VIEWED' });
        }

        res.json(message);
    } catch (error) {
        console.error('Get Contact Message Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/comms/contact-messages - Create contact message (public endpoint - no auth)
router.post('/contact-messages/public', async (req, res) => {
    try {
        const {
            sender_name,
            sender_email,
            sender_phone,
            subject,
            message,
            message_type,
        } = req.body;

        if (!sender_name || !sender_email || !subject || !message) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const contactMessage = await DjangoContactMessage.create({
            sender_name,
            sender_email,
            sender_phone,
            subject,
            message,
            message_type: message_type || 'GENERAL',
            status: 'NEW',
        });

        res.status(201).json({
            message: 'Message received successfully',
            id: contactMessage.id,
        });
    } catch (error) {
        console.error('Create Contact Message Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/comms/contact-messages/:id/assign - Assign to admin
router.patch('/contact-messages/:id/assign', requireAuth, async (req, res) => {
    try {
        const { assigned_to_id } = req.body;

        const message = await DjangoContactMessage.findByPk(req.params.id);

        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        await message.update({
            assigned_to_id,
            status: 'IN_PROGRESS',
        });

        const updatedMessage = await DjangoContactMessage.findByPk(message.id, {
            include: [{ model: DjangoUser, as: 'assigned_to' }],
        });

        res.json(updatedMessage);
    } catch (error) {
        console.error('Assign Contact Message Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/comms/contact-messages/:id/status - Update status
router.patch('/contact-messages/:id/status', requireAuth, async (req, res) => {
    try {
        const { status, notes } = req.body;

        const message = await DjangoContactMessage.findByPk(req.params.id);

        if (!message) {
            return res.status(404).json({ error: 'Message not found' });
        }

        await message.update({ status, notes });

        res.json(message);
    } catch (error) {
        console.error('Update Contact Message Status Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/comms/contact-messages/stats - Get message statistics
router.get('/contact-messages/stats/overview', requireAuth, async (req, res) => {
    try {
        const statusStats = await DjangoContactMessage.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            ],
            group: ['status'],
            raw: true,
        });

        const typeStats = await DjangoContactMessage.findAll({
            attributes: [
                'message_type',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            ],
            group: ['message_type'],
            raw: true,
        });

        res.json({ statusStats, typeStats });
    } catch (error) {
        console.error('Contact Message Stats Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
