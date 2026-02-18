const express = require('express');
const router = express.Router();
const {
    DjangoClientPayment,
    DjangoInterpreterPayment,
    DjangoExpense,
    DjangoPayrollDocument,
    DjangoClient,
    DjangoInterpreter,
    sequelize,
} = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const { Op } = require('sequelize');

// ============================================================================
// CLIENT PAYMENTS
// ============================================================================

// GET /api/finance/client-payments - List all client payments
router.get('/client-payments', requireAuth, async (req, res) => {
    try {
        const { client_id, status, start_date, end_date, limit = 50, offset = 0 } = req.query;

        let where = {};

        if (client_id) {
            where.client_id = client_id;
        }

        if (status) {
            where.status = status;
        }

        if (start_date || end_date) {
            where.created_at = {};
            if (start_date) {
                where.created_at[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.created_at[Op.lte] = new Date(end_date);
            }
        }

        const payments = await DjangoClientPayment.findAll({
            where,
            include: [
                {
                    model: DjangoClient,
                    as: 'client',
                    attributes: ['id', 'company_name', 'contact_name', 'contact_email'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']],
        });

        const total = await DjangoClientPayment.count({ where });

        res.json({
            payments,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Client Payments Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/finance/client-payments/:id - Get client payment by ID
router.get('/client-payments/:id', requireAuth, async (req, res) => {
    try {
        const payment = await DjangoClientPayment.findByPk(req.params.id, {
            include: [{ model: DjangoClient, as: 'client' }],
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        res.json(payment);
    } catch (error) {
        console.error('Get Client Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/finance/client-payments - Create client payment
router.post('/client-payments', requireAuth, async (req, res) => {
    try {
        const {
            client_id,
            amount,
            payment_method,
            invoice_number,
            reference_number,
            notes,
        } = req.body;

        const payment = await DjangoClientPayment.create({
            client_id,
            amount,
            payment_method,
            status: 'PENDING',
            invoice_number,
            reference_number,
            notes,
        });

        const completePayment = await DjangoClientPayment.findByPk(payment.id, {
            include: [{ model: DjangoClient, as: 'client' }],
        });

        res.status(201).json(completePayment);
    } catch (error) {
        console.error('Create Client Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/finance/client-payments/:id/process - Process payment
router.patch('/client-payments/:id/process', requireAuth, async (req, res) => {
    try {
        const payment = await DjangoClientPayment.findByPk(req.params.id);

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        await payment.update({
            status: 'PROCESSED',
            processed_at: new Date(),
        });

        res.json(payment);
    } catch (error) {
        console.error('Process Client Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// INTERPRETER PAYMENTS
// ============================================================================

// GET /api/finance/interpreter-payments - List all interpreter payments
router.get('/interpreter-payments', requireAuth, async (req, res) => {
    try {
        const { interpreter_id, status, start_date, end_date, limit = 50, offset = 0 } = req.query;

        let where = {};

        if (interpreter_id) {
            where.interpreter_id = interpreter_id;
        }

        if (status) {
            where.status = status;
        }

        if (start_date || end_date) {
            where.created_at = {};
            if (start_date) {
                where.created_at[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.created_at[Op.lte] = new Date(end_date);
            }
        }

        const payments = await DjangoInterpreterPayment.findAll({
            where,
            include: [
                {
                    model: DjangoInterpreter,
                    as: 'interpreter',
                    attributes: ['id', 'first_name', 'last_name', 'email'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']],
        });

        const total = await DjangoInterpreterPayment.count({ where });

        res.json({
            payments,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Interpreter Payments Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/finance/interpreter-payments/:id - Get interpreter payment by ID
router.get('/interpreter-payments/:id', requireAuth, async (req, res) => {
    try {
        const payment = await DjangoInterpreterPayment.findByPk(req.params.id, {
            include: [{ model: DjangoInterpreter, as: 'interpreter' }],
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        res.json(payment);
    } catch (error) {
        console.error('Get Interpreter Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/finance/interpreter-payments - Create interpreter payment
router.post('/interpreter-payments', requireAuth, async (req, res) => {
    try {
        const {
            interpreter_id,
            assignment_id,
            amount,
            payment_method,
            scheduled_date,
            notes,
        } = req.body;

        const payment = await DjangoInterpreterPayment.create({
            interpreter_id,
            assignment_id,
            amount,
            payment_method,
            status: 'PENDING',
            scheduled_date,
            notes,
        });

        const completePayment = await DjangoInterpreterPayment.findByPk(payment.id, {
            include: [{ model: DjangoInterpreter, as: 'interpreter' }],
        });

        res.status(201).json(completePayment);
    } catch (error) {
        console.error('Create Interpreter Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/finance/interpreter-payments/:id/process - Process payment
router.patch('/interpreter-payments/:id/process', requireAuth, async (req, res) => {
    try {
        const { proof_of_payment } = req.body;

        const payment = await DjangoInterpreterPayment.findByPk(req.params.id);

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        await payment.update({
            status: 'PROCESSED',
            processed_date: new Date(),
            proof_of_payment,
        });

        res.json(payment);
    } catch (error) {
        console.error('Process Interpreter Payment Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// EXPENSES
// ============================================================================

// GET /api/finance/expenses - List all expenses
router.get('/expenses', requireAuth, async (req, res) => {
    try {
        const { status, expense_type, start_date, end_date, limit = 50, offset = 0 } = req.query;

        let where = {};

        if (status) {
            where.status = status;
        }

        if (expense_type) {
            where.expense_type = expense_type;
        }

        if (start_date || end_date) {
            where.date_incurred = {};
            if (start_date) {
                where.date_incurred[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.date_incurred[Op.lte] = new Date(end_date);
            }
        }

        const expenses = await DjangoExpense.findAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['date_incurred', 'DESC']],
        });

        const total = await DjangoExpense.count({ where });

        res.json({
            expenses,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Expenses Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/finance/expenses - Create expense
router.post('/expenses', requireAuth, async (req, res) => {
    try {
        const {
            description,
            amount,
            expense_type,
            expense_date,
            receipt,
            notes,
        } = req.body;

        const expense = await DjangoExpense.create({
            description,
            amount,
            expense_type,
            expense_date,
            status: 'PENDING',
            receipt,
            notes,
        });

        res.status(201).json(expense);
    } catch (error) {
        console.error('Create Expense Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/finance/expenses/:id/approve - Approve expense
router.patch('/expenses/:id/approve', requireAuth, async (req, res) => {
    try {
        const { approved_by_id } = req.body;

        const expense = await DjangoExpense.findByPk(req.params.id);

        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        await expense.update({
            status: 'APPROVED',
            approved_by_id,
            approved_at: new Date(),
        });

        res.json(expense);
    } catch (error) {
        console.error('Approve Expense Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// PAYROLL DOCUMENTS
// ============================================================================

// GET /api/finance/payroll - List all payroll documents
router.get('/payroll', requireAuth, async (req, res) => {
    try {
        const { interpreter_id, status, start_date, end_date, limit = 50, offset = 0 } = req.query;

        let where = {};

        if (interpreter_id) {
            where.interpreter_id = interpreter_id;
        }

        if (status) {
            where.status = status;
        }

        if (start_date || end_date) {
            where.period_start = {};
            if (start_date) {
                where.period_start[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                where.period_start[Op.lte] = new Date(end_date);
            }
        }

        const payrollDocs = await DjangoPayrollDocument.findAll({
            where,
            include: [
                {
                    model: DjangoInterpreter,
                    as: 'interpreter',
                    attributes: ['id', 'first_name', 'last_name', 'email'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['period_start', 'DESC']],
        });

        const total = await DjangoPayrollDocument.count({ where });

        res.json({
            payrollDocs,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Payroll Documents Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/finance/payroll/:id - Get payroll document by ID
router.get('/payroll/:id', requireAuth, async (req, res) => {
    try {
        const payrollDoc = await DjangoPayrollDocument.findByPk(req.params.id, {
            include: [{ model: DjangoInterpreter, as: 'interpreter' }],
        });

        if (!payrollDoc) {
            return res.status(404).json({ error: 'Payroll document not found' });
        }

        res.json(payrollDoc);
    } catch (error) {
        console.error('Get Payroll Document Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// FINANCIAL OVERVIEW / DASHBOARD
// ============================================================================

// GET /api/finance/overview - Get financial overview
router.get('/overview', requireAuth, async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let dateFilter = {};
        if (start_date || end_date) {
            dateFilter.created_at = {};
            if (start_date) {
                dateFilter.created_at[Op.gte] = new Date(start_date);
            }
            if (end_date) {
                dateFilter.created_at[Op.lte] = new Date(end_date);
            }
        }

        // Calculate total revenue (client payments)
        const revenueResult = await DjangoClientPayment.findOne({
            where: { ...dateFilter, status: 'COMPLETED' },
            attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'total']],
            raw: true,
        });
        const totalRevenue = parseFloat(revenueResult?.total || 0);

        // Calculate total payouts (interpreter payments)
        const payoutsResult = await DjangoInterpreterPayment.findOne({
            where: { ...dateFilter, status: 'COMPLETED' },
            attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'total']],
            raw: true,
        });
        const totalPayouts = parseFloat(payoutsResult?.total || 0);

        // Calculate total expenses
        const expensesResult = await DjangoExpense.findOne({
            where: {
                status: 'APPROVED',
                ...(dateFilter.created_at ? { date_incurred: dateFilter.created_at } : {}),
            },
            attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'total']],
            raw: true,
        });
        const totalExpenses = parseFloat(expensesResult?.total || 0);

        // Calculate profit
        const profit = totalRevenue - totalPayouts - totalExpenses;

        // Pending payments count
        const pendingClientPayments = await DjangoClientPayment.count({
            where: { status: 'PENDING' },
        });

        const pendingInterpreterPayments = await DjangoInterpreterPayment.count({
            where: { status: 'PENDING' },
        });

        res.json({
            revenue: totalRevenue,
            payouts: totalPayouts,
            expenses: totalExpenses,
            profit,
            pendingPayments: {
                clients: pendingClientPayments,
                interpreters: pendingInterpreterPayments,
            },
        });
    } catch (error) {
        console.error('Get Financial Overview Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/finance/transactions - Get recent transactions (unified timeline)
router.get('/transactions', requireAuth, async (req, res) => {
    try {
        const { limit = 20 } = req.query;

        // Fetch recent client payments
        const clientPayments = await DjangoClientPayment.findAll({
            include: [{ model: DjangoClient, as: 'client', attributes: ['id', 'company_name', 'email', 'phone'] }],
            limit: parseInt(limit),
            order: [['payment_date', 'DESC']],
        });

        // Fetch recent interpreter payments
        const interpreterPayments = await DjangoInterpreterPayment.findAll({
            include: [{ model: DjangoInterpreter, as: 'interpreter', attributes: ['id'] }],
            limit: parseInt(limit),
            order: [['created_at', 'DESC']],
        });

        // Fetch recent expenses
        const expenses = await DjangoExpense.findAll({
            limit: parseInt(limit),
            order: [['date_incurred', 'DESC']],
        });

        // Combine and format
        const transactions = [
            ...clientPayments.map(p => ({
                type: 'CLIENT_PAYMENT',
                id: p.id,
                amount: p.amount,
                date: p.payment_date,
                status: p.status,
                description: `Payment from ${p.client?.company_name || 'Unknown'}`,
                details: p,
            })),
            ...interpreterPayments.map(p => ({
                type: 'INTERPRETER_PAYMENT',
                id: p.id,
                amount: p.amount,
                date: p.created_at,
                status: p.status,
                description: `Interpreter payment #${p.id}`,
                details: p,
            })),
            ...expenses.map(e => ({
                type: 'EXPENSE',
                id: e.id,
                amount: e.amount,
                date: e.date_incurred,
                status: e.status,
                description: e.description,
                details: e,
            })),
        ];

        // Sort by date and limit
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        const limitedTransactions = transactions.slice(0, parseInt(limit));

        res.json(limitedTransactions);
    } catch (error) {
        console.error('Get Transactions Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
