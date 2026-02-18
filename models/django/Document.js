const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoDocument = sequelize.define('DjangoDocument', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        title: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        document_type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            comment: 'Type: Contract, W9, I9, BackgroundCheck, Insurance, Other',
        },
        file_url: {
            type: DataTypes.STRING(500),
            allowNull: true,
            comment: 'S3 URL or external link',
        },
        s3_key: {
            type: DataTypes.STRING(255),
            allowNull: true,
            comment: 'S3 key if stored in S3',
        },
        uploaded_by_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'app_user',
                key: 'id',
            },
        },
        related_interpreter_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'app_interpreter',
                key: 'id',
            },
        },
        related_client_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'app_client',
                key: 'id',
            },
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'ACTIVE',
            comment: 'Status: ACTIVE, ARCHIVED, EXPIRED',
        },
        expiration_date: {
            type: DataTypes.DATE,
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
        tableName: 'app_document',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoDocument.associate = (models) => {
        DjangoDocument.belongsTo(models.DjangoUser, {
            foreignKey: 'uploaded_by_id',
            as: 'uploaded_by',
        });
        DjangoDocument.belongsTo(models.DjangoInterpreter, {
            foreignKey: 'related_interpreter_id',
            as: 'interpreter',
        });
        DjangoDocument.belongsTo(models.DjangoClient, {
            foreignKey: 'related_client_id',
            as: 'client',
        });
    };

    return DjangoDocument;
};
