const sequelize = require('../services/db');

// Django models (read-write, NO SYNC — Django manages schema)
const DjangoUser = require('./django/User');
const DjangoInterpreter = require('./django/Interpreter');
const DjangoClient = require('./django/Client');
const DjangoLanguage = require('./django/Language');
const DjangoInterpreterLanguage = require('./django/InterpreterLanguage');
const DjangoAssignment = require('./django/Assignment');
const DjangoServiceType = require('./django/ServiceType');
const DjangoClientPayment = require('./django/ClientPayment');
const DjangoInterpreterPayment = require('./django/InterpreterPayment');
const DjangoExpense = require('./django/Expense');
const DjangoPayrollDocument = require('./django/PayrollDocument');

// JH models (read-write, auto-sync)
const JhUser = require('./jh/User');
const JhInvoice = require('./jh/Invoice');
const JhPayStub = require('./jh/PayStub');
const JhStatement = require('./jh/Statement');
const DjangoDocument = require('./django/Document');
const DjangoNotification = require('./django/Notification');
const DjangoContactMessage = require('./django/ContactMessage');

// Initialize Django models with { sync: false } to prevent schema changes
const djangoModels = {
    DjangoUser: DjangoUser(sequelize),
    DjangoInterpreter: DjangoInterpreter(sequelize),
    DjangoClient: DjangoClient(sequelize),
    DjangoLanguage: DjangoLanguage(sequelize),
    DjangoInterpreterLanguage: DjangoInterpreterLanguage(sequelize),
    DjangoAssignment: DjangoAssignment(sequelize),
    DjangoServiceType: DjangoServiceType(sequelize),
    DjangoClientPayment: DjangoClientPayment(sequelize),
    DjangoInterpreterPayment: DjangoInterpreterPayment(sequelize),
    DjangoExpense: DjangoExpense(sequelize),
    DjangoPayrollDocument: DjangoPayrollDocument(sequelize),
    DjangoDocument: DjangoDocument(sequelize),
    DjangoNotification: DjangoNotification(sequelize),
    DjangoContactMessage: DjangoContactMessage(sequelize),
};

// Initialize JH models (auto-sync)
const jhModels = {
    JhUser: JhUser(sequelize),
    JhInvoice: JhInvoice(sequelize),
    JhPayStub: JhPayStub(sequelize),
    JhStatement: JhStatement(sequelize),
};

// Define associations for Django models (if needed)
Object.values(djangoModels).forEach((model) => {
    if (model.associate) {
        model.associate(djangoModels);
    }
});

// Define associations for JH models (if needed)
Object.values(jhModels).forEach((model) => {
    if (model.associate) {
        model.associate(jhModels);
    }
});

// Sync ONLY JH tables (never touch Django tables)
(async () => {
    try {
        // Get JH model names to sync only those
        const jhModelNames = Object.keys(jhModels);

        // Sync only JH models
        for (const modelName of jhModelNames) {
            const model = jhModels[modelName];
            await model.sync({ alter: true });
            console.log(`✅ Synced table: ${model.tableName}`);
        }

        console.log('✅ JH tables synchronized successfully');
    } catch (error) {
        console.error('❌ Error syncing JH tables:', error);
    }
})();

module.exports = {
    sequelize,
    ...djangoModels,
    ...jhModels,
};
