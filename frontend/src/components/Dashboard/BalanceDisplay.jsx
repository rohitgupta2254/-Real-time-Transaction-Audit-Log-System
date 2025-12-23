import React from 'react';
import './BalanceDisplay.css';

const BalanceDisplay = ({ balance }) => {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    return (
        <div className="balance-card">
            <div className="balance-header">
                <h2>Current Balance</h2>
                <span className="balance-badge">USD</span>
            </div>
            
            <div className="balance-amount">
                <h1>{formatCurrency(balance)}</h1>
                <div className="balance-trend">
                    <span className="trend-up">↗</span>
                    <span className="trend-text">Updated in real-time</span>
                </div>
            </div>
            
            <div className="balance-details">
                <div className="detail-item">
                    <span className="detail-label">Available</span>
                    <span className="detail-value">{formatCurrency(balance)}</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Status</span>
                    <span className="status-active">Active</span>
                </div>
            </div>
            
            <div className="balance-actions">
                <button className="action-button" disabled>
                    View Statement
                </button>
                <button className="action-button primary" disabled>
                    Add Funds
                </button>
            </div>
        </div>
    );
};

export default BalanceDisplay;