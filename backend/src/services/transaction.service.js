const sequelize = require('../config/database');
const { Op } = require('sequelize');
const Account = require('../models/account.model');
const Transaction = require('../models/transaction.model');
const { v4: uuidv4 } = require('uuid');

class TransactionService {
    /**
     * Transfer funds between accounts with ACID compliance
     * @param {number} senderUserId - ID of the sender
     * @param {string} receiverAccountNumber - Account number of receiver
     * @param {number} amount - Amount to transfer
     * @param {string} description - Transfer description
     * @returns {Promise<Object>} Transfer result
     */
    async transferFunds(senderUserId, receiverAccountNumber, amount, description = '') {
        const transaction = await sequelize.transaction();
        
        try {
            // Lock sender's account for update
            const senderAccount = await Account.findOne({
                where: { user_id: senderUserId },
                lock: transaction.LOCK.UPDATE,
                transaction
            });

            if (!senderAccount) {
                throw new Error('Sender account not found');
            }

            if (!senderAccount.is_active) {
                throw new Error('Sender account is deactivated');
            }

            // Check if sender has sufficient balance
            if (Number(senderAccount.balance) < amount) {
                throw new Error('Insufficient funds');
            }

            // Lock receiver's account for update
            const receiverAccount = await Account.findOne({
                where: { account_number: receiverAccountNumber },
                lock: transaction.LOCK.UPDATE,
                transaction
            });

            if (!receiverAccount) {
                throw new Error('Receiver account not found');
            }

            if (!receiverAccount.is_active) {
                throw new Error('Receiver account is deactivated');
            }

            if (senderAccount.account_number === receiverAccountNumber) {
                throw new Error('Cannot transfer to your own account');
            }

            // Perform the transfer (atomic operation)
            await senderAccount.decrement('balance', { by: amount, transaction });
            await receiverAccount.increment('balance', { by: amount, transaction });

            // Create transaction record (audit log)
            const transactionRecord = await Transaction.create({
                transaction_id: uuidv4(),
                sender_account: senderAccount.account_number,
                receiver_account: receiverAccount.account_number,
                amount: amount,
                currency: senderAccount.currency,
                status: 'COMPLETED',
                description: description,
                completed_at: new Date(),
                metadata: {
                    sender_user_id: senderUserId,
                    receiver_user_id: receiverAccount.user_id
                }
            }, { transaction });

            // Commit the transaction
            await transaction.commit();

            // Return updated sender account
            const updatedSenderAccount = await Account.findByPk(senderAccount.id);

            return {
                transaction: transactionRecord,
                sender_balance: updatedSenderAccount.balance,
                receiver_account: receiverAccountNumber,
                amount: amount
            };

        } catch (error) {
            // Rollback transaction on error
            await transaction.rollback();
            
            // Create failed transaction record for audit
            const senderAccount = await Account.findOne({ where: { user_id: senderUserId } });
            if (senderAccount) {
                await Transaction.create({
                    transaction_id: uuidv4(),
                    sender_account: senderAccount.account_number,
                    receiver_account: receiverAccountNumber,
                    amount: amount,
                    status: 'FAILED',
                    description: `Transfer failed: ${error.message}`,
                    metadata: {
                        error: error.message,
                        sender_user_id: senderUserId
                    }
                });
            }

            throw error;
        }
    }

    /**
     * Get transaction history for a user
     * @param {number} userId - User ID
     * @param {number} page - Page number
     * @param {number} limit - Items per page
     * @returns {Promise<Object>} Paginated transaction history
     */
    async getUserTransactionHistory(userId, page = 1, limit = 20) {
        const userAccount = await Account.findOne({ where: { user_id: userId } });
        
        if (!userAccount) {
            throw new Error('User account not found');
        }

        const offset = (page - 1) * limit;

            const { count, rows } = await Transaction.findAndCountAll({
            where: {
                [Op.or]: [
                    { sender_account: userAccount.account_number },
                    { receiver_account: userAccount.account_number }
                ]
            },
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        return {
            transactions: rows,
            pagination: {
                total: count,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(count / limit)
            }
        };
    }

    /**
     * Get user's current balance
     * @param {number} userId - User ID
     * @returns {Promise<Object>} Account balance information
     */
    async getUserBalance(userId) {
        const account = await Account.findOne({ 
            where: { user_id: userId },
            attributes: ['account_number', 'balance', 'currency', 'updated_at']
        });

        if (!account) {
            throw new Error('Account not found');
        }

        return {
            account_number: account.account_number,
            balance: account.balance,
            currency: account.currency,
            last_updated: account.updated_at
        };
    }
}

module.exports = new TransactionService();