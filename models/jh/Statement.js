const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const JhStatement = sequelize.define('JhStatement', {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
        },
        statementId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false, // 'monthly' or 'yearly'
        },
        workerType: {
            type: DataTypes.STRING,
            allowNull: false, // 'employee' or 'contractor'
        },
        workerId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        workerName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        year: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        month: {
            type: DataTypes.INTEGER,
            allowNull: true, // Only for monthly
        },
        summary: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        missions: {
            type: DataTypes.JSON,
            allowNull: true, // For contractor statements
        },
        totalGross: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        totalNet: {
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
        tableName: 'jh_statements',
        timestamps: true,
    });

    return JhStatement;
};
