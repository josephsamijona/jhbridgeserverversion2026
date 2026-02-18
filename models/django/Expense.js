const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoExpense = sequelize.define('DjangoExpense', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        expense_type: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        date_incurred: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        date_paid: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'PENDING',
        },
        receipt: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        approved_by_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    }, {
        tableName: 'app_expense',
        timestamps: false,
        freezeTableName: true,
    });

    return DjangoExpense;
};
