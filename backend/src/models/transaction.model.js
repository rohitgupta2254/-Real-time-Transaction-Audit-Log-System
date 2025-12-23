const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    transaction_id: {
        type: DataTypes.STRING(36),
        unique: true,
        allowNull: false
    },
    sender_account: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    receiver_account: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        validate: {
            min: 0.01
        }
    },
    currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'USD'
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'),
        defaultValue: 'PENDING'
    },
    description: {
        type: DataTypes.TEXT
    },
    completed_at: {
        type: DataTypes.DATE
    },
    metadata: {
        type: DataTypes.JSON
    }
}, {
    tableName: 'transactions',
    timestamps: true,
    indexes: [
        {
            fields: ['sender_account']
        },
        {
            fields: ['receiver_account']
        },
        {
            fields: ['status']
        },
        {
            fields: ['created_at']
        },
        {
            fields: ['transaction_id']
        }
    ]
});

module.exports = Transaction;