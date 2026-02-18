const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoLanguage = sequelize.define('DjangoLanguage', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
        code: {
            type: DataTypes.STRING(10),
            allowNull: false,
            unique: true,
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    }, {
        tableName: 'app_language',
        timestamps: false,
        freezeTableName: true,
    });

    return DjangoLanguage;
};
