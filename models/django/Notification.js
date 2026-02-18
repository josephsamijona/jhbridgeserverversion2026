const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoNotification = sequelize.define('DjangoNotification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        recipient_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_user',
                key: 'id',
            },
            comment: 'User receiving the notification',
        },
        notification_type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Type: ASSIGNMENT, PAYMENT, DOCUMENT, COMPLIANCE, SYSTEM, MESSAGE',
        },
        title: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        is_read: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        read_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        action_url: {
            type: DataTypes.STRING(500),
            allowNull: true,
            comment: 'Optional URL to redirect user when clicking notification',
        },
        related_object_type: {
            type: DataTypes.STRING(50),
            allowNull: true,
            comment: 'Optional: assignment, payment, document, etc.',
        },
        related_object_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'ID of the related object',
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
        tableName: 'app_notification',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoNotification.associate = (models) => {
        DjangoNotification.belongsTo(models.DjangoUser, {
            foreignKey: 'recipient_id',
            as: 'recipient',
        });
    };

    return DjangoNotification;
};
