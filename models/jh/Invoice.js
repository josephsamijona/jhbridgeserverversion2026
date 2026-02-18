const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const JhInvoice = sequelize.define('JhInvoice', {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
        },
        invoiceId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'unpaid',
        },
        // Client info (can be manual or from Django table)
        client: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        // Service rows
        services: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        subtotal: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        taxRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0,
        },
        taxAmount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        paymentMethod: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        paymentInfo: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        hash: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        pdfS3Key: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        paidAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    }, {
        tableName: 'jh_invoices',
        timestamps: true,
    });

    return JhInvoice;
};
