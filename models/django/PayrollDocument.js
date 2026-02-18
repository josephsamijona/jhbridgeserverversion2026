const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoPayrollDocument = sequelize.define('DjangoPayrollDocument', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        interpreter_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_interpreter',
                key: 'id',
            },
        },
        document_number: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        period_start: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        period_end: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        gross_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        reimbursements_total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        deductions_total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        net_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'DRAFT',
        },
        pdf_file: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        created_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    }, {
        tableName: 'app_payrolldocument',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoPayrollDocument.associate = (models) => {
        DjangoPayrollDocument.belongsTo(models.DjangoInterpreter, {
            foreignKey: 'interpreter_id',
            as: 'interpreter',
        });
    };

    return DjangoPayrollDocument;
};
