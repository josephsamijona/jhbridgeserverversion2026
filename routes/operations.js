const express = require('express');
const router = express.Router();
const {
    DjangoAssignment,
    DjangoInterpreter,
    DjangoClient,
    DjangoServiceType,
} = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const { Op } = require('sequelize');

// ============================================================================
// ASSIGNMENTS / MISSIONS
// ============================================================================

// GET /api/operations/assignments - List all assignments with filters
router.get('/assignments', requireAuth, async (req, res) => {
    try {
        const {
            status,
            interpreter_id,
            client_id,
            start_date,
            end_date,
            limit = 50,
            offset = 0
        } = req.query;

        let where = {};

        // Filter by status
        if (status) {
            where.status = status;
        }

        // Filter by interpreter
        if (interpreter_id) {
            where.interpreter_id = interpreter_id;
        }

        // Filter by client
        if (client_id) {
            where.client_id = client_id;
        }

        // Filter by date range
        if (start_date || end_date) {
            where.start_time = {};
            if (start_date) {
                where.start_time[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.start_time[Op.lte] = new Date(end_date);
            }
        }

        const assignments = await DjangoAssignment.findAll({
            where,
            include: [
                {
                    model: DjangoInterpreter,
                    as: 'interpreter',
                    attributes: ['id', 'first_name', 'last_name', 'email', 'phone'],
                },
                {
                    model: DjangoClient,
                    as: 'client',
                    attributes: ['id', 'company_name', 'contact_name', 'contact_email'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['start_time', 'DESC']],
        });

        const total = await DjangoAssignment.count({ where });

        res.json({
            assignments,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
            },
        });
    } catch (error) {
        console.error('List Assignments Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/operations/assignments/:id - Get assignment by ID
router.get('/assignments/:id', requireAuth, async (req, res) => {
    try {
        const assignment = await DjangoAssignment.findByPk(req.params.id, {
            include: [
                {
                    model: DjangoInterpreter,
                    as: 'interpreter',
                },
                {
                    model: DjangoClient,
                    as: 'client',
                },
            ],
        });

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        res.json(assignment);
    } catch (error) {
        console.error('Get Assignment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/operations/assignments - Create new assignment
router.post('/assignments', requireAuth, async (req, res) => {
    try {
        const {
            interpreter_id,
            client_id,
            service_type_id,
            start_time,
            end_time,
            location,
            address,
            interpreter_rate,
            client_rate,
            notes,
        } = req.body;

        const assignment = await DjangoAssignment.create({
            interpreter_id,
            client_id,
            service_type_id,
            start_time,
            end_time,
            location,
            address,
            status: 'SCHEDULED',
            interpreter_rate,
            client_rate,
            notes,
            is_paid: false,
        });

        // Fetch complete assignment with associations
        const completeAssignment = await DjangoAssignment.findByPk(assignment.id, {
            include: [
                { model: DjangoInterpreter, as: 'interpreter' },
                { model: DjangoClient, as: 'client' },
            ],
        });

        res.status(201).json(completeAssignment);
    } catch (error) {
        console.error('Create Assignment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/operations/assignments/:id - Update assignment
router.put('/assignments/:id', requireAuth, async (req, res) => {
    try {
        const assignment = await DjangoAssignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        const updates = req.body;
        delete updates.id;

        await assignment.update(updates);

        // Fetch updated assignment
        const updatedAssignment = await DjangoAssignment.findByPk(req.params.id, {
            include: [
                { model: DjangoInterpreter, as: 'interpreter' },
                { model: DjangoClient, as: 'client' },
            ],
        });

        res.json(updatedAssignment);
    } catch (error) {
        console.error('Update Assignment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/operations/assignments/:id/status - Update assignment status
router.patch('/assignments/:id/status', requireAuth, async (req, res) => {
    try {
        const { status } = req.body;

        const assignment = await DjangoAssignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        await assignment.update({ status });

        res.json(assignment);
    } catch (error) {
        console.error('Update Assignment Status Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/operations/assignments/:id/paid - Mark assignment as paid
router.patch('/assignments/:id/paid', requireAuth, async (req, res) => {
    try {
        const assignment = await DjangoAssignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        await assignment.update({
            is_paid: true,
            paid_at: new Date(),
        });

        res.json(assignment);
    } catch (error) {
        console.error('Mark Assignment Paid Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/operations/assignments/:id - Delete assignment
router.delete('/assignments/:id', requireAuth, async (req, res) => {
    try {
        const assignment = await DjangoAssignment.findByPk(req.params.id);

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found' });
        }

        await assignment.destroy();
        res.json({ message: 'Assignment deleted' });
    } catch (error) {
        console.error('Delete Assignment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// SERVICE TYPES
// ============================================================================

// GET /api/operations/service-types - List all service types
router.get('/service-types', requireAuth, async (req, res) => {
    try {
        const { active_only = 'true' } = req.query;

        let where = {};
        if (active_only === 'true') {
            where.is_active = true;
        }

        const serviceTypes = await DjangoServiceType.findAll({
            where,
            order: [['name', 'ASC']],
        });

        res.json(serviceTypes);
    } catch (error) {
        console.error('List Service Types Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/operations/service-types/:id - Get service type by ID
router.get('/service-types/:id', requireAuth, async (req, res) => {
    try {
        const serviceType = await DjangoServiceType.findByPk(req.params.id);

        if (!serviceType) {
            return res.status(404).json({ error: 'Service type not found' });
        }

        res.json(serviceType);
    } catch (error) {
        console.error('Get Service Type Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/operations/service-types - Create new service type
router.post('/service-types', requireAuth, async (req, res) => {
    try {
        const {
            name,
            description,
            base_rate,
            minimum_hours,
            cancellation_policy,
            is_active,
        } = req.body;

        const serviceType = await DjangoServiceType.create({
            name,
            description,
            base_rate,
            minimum_hours: minimum_hours || 2,
            cancellation_policy,
            is_active: is_active !== undefined ? is_active : true,
        });

        res.status(201).json(serviceType);
    } catch (error) {
        console.error('Create Service Type Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/operations/service-types/:id - Update service type
router.put('/service-types/:id', requireAuth, async (req, res) => {
    try {
        const serviceType = await DjangoServiceType.findByPk(req.params.id);

        if (!serviceType) {
            return res.status(404).json({ error: 'Service type not found' });
        }

        const updates = req.body;
        delete updates.id;

        await serviceType.update(updates);

        res.json(serviceType);
    } catch (error) {
        console.error('Update Service Type Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/operations/service-types/:id - Delete service type (soft delete)
router.delete('/service-types/:id', requireAuth, async (req, res) => {
    try {
        const serviceType = await DjangoServiceType.findByPk(req.params.id);

        if (!serviceType) {
            return res.status(404).json({ error: 'Service type not found' });
        }

        // Soft delete - mark as inactive instead of actually deleting
        await serviceType.update({ is_active: false });

        res.json({ message: 'Service type deactivated' });
    } catch (error) {
        console.error('Delete Service Type Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// STATISTICS / DASHBOARD
// ============================================================================

// GET /api/operations/stats - Get operational statistics
router.get('/stats', requireAuth, async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let where = {};
        if (start_date || end_date) {
            where.start_time = {};
            if (start_date) {
                where.start_time[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.start_time[Op.lte] = new Date(end_date);
            }
        }

        // Count assignments by status
        const totalAssignments = await DjangoAssignment.count({ where });
        const scheduledAssignments = await DjangoAssignment.count({
            where: { ...where, status: 'SCHEDULED' },
        });
        const completedAssignments = await DjangoAssignment.count({
            where: { ...where, status: 'COMPLETED' },
        });
        const cancelledAssignments = await DjangoAssignment.count({
            where: { ...where, status: 'CANCELLED' },
        });

        // Count active interpreters with assignments
        const activeInterpreters = await DjangoAssignment.count({
            where,
            distinct: true,
            col: 'interpreter_id',
        });

        // Count active clients with assignments
        const activeClients = await DjangoAssignment.count({
            where,
            distinct: true,
            col: 'client_id',
        });

        res.json({
            assignments: {
                total: totalAssignments,
                scheduled: scheduledAssignments,
                completed: completedAssignments,
                cancelled: cancelledAssignments,
            },
            activeInterpreters,
            activeClients,
        });
    } catch (error) {
        console.error('Get Stats Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
