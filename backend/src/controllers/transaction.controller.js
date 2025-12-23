const transactionService = require('../services/transaction.service');

/**
 * Transfer funds between accounts
 */
exports.transferFunds = async (req, res, next) => {
    try {
        const { receiver_account, amount, description } = req.body;
        const senderUserId = req.user.id;

        const result = await transactionService.transferFunds(
            senderUserId,
            receiver_account,
            parseFloat(amount),
            description
        );

        res.json({
            success: true,
            message: 'Transfer successful',
            data: {
                transaction_id: result.transaction.transaction_id,
                amount: result.amount,
                receiver_account: result.receiver_account,
                new_balance: result.sender_balance,
                timestamp: result.transaction.completed_at
            }
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Get transaction history
 */
exports.getTransactionHistory = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const userId = req.user.id;

        const history = await transactionService.getUserTransactionHistory(userId, page, limit);

        res.json({
            success: true,
            data: history.transactions,
            pagination: history.pagination
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Get current balance
 */
exports.getBalance = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const balanceInfo = await transactionService.getUserBalance(userId);

        res.json({
            success: true,
            data: balanceInfo
        });

    } catch (error) {
        next(error);
    }
};