const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const JhPayStub = sequelize.define('JhPayStub', {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
        },
        payStubId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        workerType: {
            type: DataTypes.STRING,
            allowNull: false, // 'employee' or 'contractor'
        },
        // Worker profile (can be manual or from Django table)
        worker: {
            type: DataTypes.JSON,
            allowNull: true, // For employee
        },
        contractor: {
            type: DataTypes.JSON,
            allowNull: true, // For contractor
        },
        // For employee
        period: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        earnings: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        deductions: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        ytd: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        // For contractor
        missions: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        grossPay: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        netPay: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        pdfS3Key: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    }, {
        tableName: 'jh_paystubs',
        timestamps: true,
    });

    return JhPayStub;
};
