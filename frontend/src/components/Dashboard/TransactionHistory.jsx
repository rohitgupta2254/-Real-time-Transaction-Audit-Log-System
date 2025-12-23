import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllUsers } from '../../services/transaction';
import './TransactionHistory.css';

const TransactionHistory = ({ transactions, loading, onRefresh }) => {
    const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'descending' });
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Normalize transaction fields coming from backend (Sequelize may return camelCase)
    const normalizedTransactions = useMemo(() => {
        return (transactions || []).map(t => ({
            ...t,
            created_at: t.created_at || t.createdAt || null,
            completed_at: t.completed_at || t.completedAt || null,
            amount: typeof t.amount === 'string' ? parseFloat(t.amount) : t.amount
        }));
    }, [transactions]);

    // Map account_number -> owner name
    const [accountOwnerMap, setAccountOwnerMap] = useState({});

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const resp = await getAllUsers();
                if (resp && resp.success && mounted) {
                    const map = {};
                    resp.data.forEach(u => {
                        if (u.account_number) map[u.account_number] = u.full_name || u.username || u.email || '';
                    });
                    setAccountOwnerMap(map);
                }
            } catch (e) {
                // ignore, optional feature
            }
        })();
        return () => { mounted = false; };
    }, []);

    // Format date (robust to missing/invalid values)
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            const alt = new Date(String(dateString).trim() + 'Z');
            if (!isNaN(alt.getTime())) {
                return alt.toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                });
            }
            return '';
        }

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    // Get status badge class
    const getStatusClass = (status) => {
        switch (status) {
            case 'COMPLETED': return 'status-completed';
            case 'PENDING': return 'status-pending';
            case 'FAILED': return 'status-failed';
            case 'CANCELLED': return 'status-cancelled';
            default: return 'status-unknown';
        }
    };

    // Filter transactions
    const filteredTransactions = useMemo(() => {
        let result = [...normalizedTransactions];
        
        // Apply status filter
        if (filter !== 'all') {
            result = result.filter(t => t.status === filter.toUpperCase());
        }
        
        // Apply search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(t => 
                (t.transaction_id && t.transaction_id.toLowerCase().includes(term)) ||
                (t.sender_account && t.sender_account.toLowerCase().includes(term)) ||
                (t.receiver_account && t.receiver_account.toLowerCase().includes(term)) ||
                (t.description && t.description.toLowerCase().includes(term))
            );
        }
        
        return result;
    }, [normalizedTransactions, filter, searchTerm]);

    // Sort transactions
    const sortedTransactions = useMemo(() => {
        const sortableItems = [...filteredTransactions];
        
        if (sortConfig.key) {
            sortableItems.sort((a, b) => {
                let aValue = a[sortConfig.key];
                let bValue = b[sortConfig.key];

                // Handle different data types
                if (sortConfig.key.includes('_at') || sortConfig.key === 'completed_at') {
                    aValue = new Date(aValue).getTime();
                    bValue = new Date(bValue).getTime();
                } else if (sortConfig.key === 'amount') {
                    aValue = parseFloat(aValue);
                    bValue = parseFloat(bValue);
                }

                if (aValue < bValue) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        
        return sortableItems;
    }, [filteredTransactions, sortConfig]);

    // Handle sort request
    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    // Get sort indicator
    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '↕';
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    const { user } = useAuth();
    const userAccountNumber = user?.account?.account_number;

    // Get transaction type relative to logged-in user
    const getTransactionType = (transaction) => {
        if (!userAccountNumber) return 'other';
        if (transaction.receiver_account === userAccountNumber) return 'incoming';
        if (transaction.sender_account === userAccountNumber) return 'outgoing';
        return 'other';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading transactions...</p>
            </div>
        );
    }

    return (
        <div className="transaction-history">
            <div className="history-header">
                <div className="header-left">
                    <h2>Transaction History</h2>
                    <div className="stats">
                        <span className="stat-item">
                            Total: <strong>{normalizedTransactions.length}</strong>
                        </span>
                        <span className="stat-item">
                            Filtered: <strong>{filteredTransactions.length}</strong>
                        </span>
                    </div>
                </div>
                
                <div className="header-controls">
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Search transactions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                        <span className="search-icon">🔍</span>
                    </div>
                    
                    <div className="filter-buttons">
                        <button 
                            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button 
                            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                            onClick={() => setFilter('completed')}
                        >
                            Completed
                        </button>
                        <button 
                            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending
                        </button>
                        <button 
                            className={`filter-btn ${filter === 'failed' ? 'active' : ''}`}
                            onClick={() => setFilter('failed')}
                        >
                            Failed
                        </button>
                    </div>
                    
                    <button onClick={onRefresh} className="refresh-btn">
                        ↻ Refresh
                    </button>
                </div>
            </div>

            {sortedTransactions.length === 0 ? (
                <div className="no-transactions">
                    <div className="empty-state">
                        <div className="empty-icon">📊</div>
                        <h3>No transactions found</h3>
                        <p>
                            {searchTerm || filter !== 'all' 
                                ? 'Try changing your search or filter criteria'
                                : 'Make your first transfer to see transaction history here'}
                        </p>
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm('')}
                                className="clear-search-btn"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="transactions-table">
                        <thead>
                            <tr>
                                <th 
                                    onClick={() => requestSort('transaction_id')}
                                    className="sortable"
                                >
                                    Transaction ID {getSortIndicator('transaction_id')}
                                </th>
                                <th 
                                    onClick={() => requestSort('sender_account')}
                                    className="sortable"
                                >
                                    From {getSortIndicator('sender_account')}
                                </th>
                                <th 
                                    onClick={() => requestSort('receiver_account')}
                                    className="sortable"
                                >
                                    To {getSortIndicator('receiver_account')}
                                </th>
                                <th 
                                    onClick={() => requestSort('amount')}
                                    className="sortable"
                                >
                                    Amount {getSortIndicator('amount')}
                                </th>
                                <th 
                                    onClick={() => requestSort('status')}
                                    className="sortable"
                                >
                                    Status {getSortIndicator('status')}
                                </th>
                                <th 
                                    onClick={() => requestSort('created_at')}
                                    className="sortable"
                                >
                                    Date {getSortIndicator('created_at')}
                                </th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedTransactions.map((transaction) => (
                                <tr key={transaction.id} className="transaction-row">
                                    <td className="transaction-id">
                                        <div className="id-display">
                                            {transaction.transaction_id && transaction.transaction_id.substring(0, 8)}...
                                        </div>
                                        <div className="id-tooltip">
                                            {transaction.transaction_id}
                                        </div>
                                    </td>
                                    <td className="sender">
                                        <div className="account-line">
                                            <div className="acct">{transaction.sender_account}</div>
                                            <div className="owner">{accountOwnerMap[transaction.sender_account] || ''}</div>
                                        </div>
                                    </td>
                                    <td className="receiver">
                                        <div className="account-line">
                                            <div className="acct">{transaction.receiver_account}</div>
                                            <div className="owner">{accountOwnerMap[transaction.receiver_account] || ''}</div>
                                        </div>
                                    </td>
                                    <td className="amount">
                                        <span className={`amount-display ${
                                            getTransactionType(transaction) === 'outgoing' ? 'negative' : 'positive'
                                        }`}>
                                            {getTransactionType(transaction) === 'outgoing'
                                                ? `-${formatCurrency(Math.abs(transaction.amount))}`
                                                : formatCurrency(Math.abs(transaction.amount))}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${getStatusClass(transaction.status)}`}>
                                            {transaction.status}
                                        </span>
                                    </td>
                                    <td className="date">
                                        <div className="date-display">
                                            {formatDate(transaction.created_at)}
                                        </div>
                                        {transaction.completed_at && (
                                            <div className="completed-time">
                                                Completed: {formatDate(transaction.completed_at)}
                                            </div>
                                        )}
                                    </td>
                                    <td className="actions">
                                        <button 
                                            className="view-details-btn"
                                            onClick={() => console.log('View details:', transaction)}
                                            title="View transaction details"
                                        >
                                            👁️
                                        </button>
                                        <button 
                                            className="copy-btn"
                                            onClick={() => {
                                                navigator.clipboard.writeText(transaction.transaction_id);
                                                alert('Transaction ID copied to clipboard!');
                                            }}
                                            title="Copy Transaction ID"
                                        >
                                            📋
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="history-footer">
                <div className="pagination-info">
                    Showing {sortedTransactions.length} of {normalizedTransactions.length} transactions
                </div>
                
                <div className="legend">
                    <div className="legend-item">
                        <span className="legend-dot completed"></span>
                        <span>Completed</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-dot pending"></span>
                        <span>Pending</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-dot failed"></span>
                        <span>Failed</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-dot cancelled"></span>
                        <span>Cancelled</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionHistory;