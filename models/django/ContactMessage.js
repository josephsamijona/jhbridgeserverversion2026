const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoContactMessage = sequelize.define('DjangoContactMessage', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        sender_name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        sender_email: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        sender_phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        subject: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        message_type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: 'GENERAL',
            comment: 'Type: GENERAL, QUOTE_REQUEST, SUPPORT, COMPLAINT, FEEDBACK',
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'NEW',
            comment: 'Status: NEW, VIEWED, IN_PROGRESS, RESOLVED, CLOSED',
        },
        assigned_to_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'app_user',
                key: 'id',
            },
            comment: 'Admin user assigned to handle this message',
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Internal notes for follow-up',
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
        tableName: 'app_contactmessage',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoContactMessage.associate = (models) => {
        DjangoContactMessage.belongsTo(models.DjangoUser, {
            foreignKey: 'assigned_to_id',
            as: 'assigned_to',
        });
    };

    return DjangoContactMessage;
};
