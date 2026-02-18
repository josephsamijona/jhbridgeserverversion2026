const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoInterpreterLanguage = sequelize.define('DjangoInterpreterLanguage', {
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
        language_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_language',
                key: 'id',
            },
        },
        proficiency: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        is_primary: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        certified: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        certification_details: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    }, {
        tableName: 'app_interpreterlanguage',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoInterpreterLanguage.associate = (models) => {
        DjangoInterpreterLanguage.belongsTo(models.DjangoInterpreter, {
            foreignKey: 'interpreter_id',
            as: 'interpreter',
        });
        DjangoInterpreterLanguage.belongsTo(models.DjangoLanguage, {
            foreignKey: 'language_id',
            as: 'language',
        });
    };

    return DjangoInterpreterLanguage;
};
