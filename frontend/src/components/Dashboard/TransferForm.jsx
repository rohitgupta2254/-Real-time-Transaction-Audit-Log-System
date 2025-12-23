import React, { useState } from 'react';
import './TransferForm.css';

const TransferForm = ({ onTransferSuccess, currentBalance }) => {
    const [formData, setFormData] = useState({
        receiver_account: '',
        amount: '',
        description: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear errors when user types
        if (error) setError('');
        if (success) setSuccess('');
    };

    const validateForm = () => {
        if (!formData.receiver_account.trim()) {
            setError('Receiver account number is required');
            return false;
        }
        
        if (formData.receiver_account.length < 5) {
            setError('Account number must be at least 5 characters');
            return false;
        }
        
        if (!formData.amount) {
            setError('Amount is required');
            return false;
        }
        
        const amount = parseFloat(formData.amount);
        if (isNaN(amount) || amount <= 0) {
            setError('Amount must be a positive number');
            return false;
        }
        
        if (amount > currentBalance) {
            setError(`Insufficient funds. Available: $${currentBalance.toFixed(2)}`);
            return false;
        }
        
        if (amount > 10000) {
            setError('Maximum transfer amount is $10,000');
            return false;
        }
        
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await fetch('/api/transactions/transfer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    receiver_account: formData.receiver_account.trim(),
                    amount: parseFloat(formData.amount),
                    description: formData.description.trim()
                })
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(`Transfer of $${formData.amount} completed successfully!`);
                setFormData({
                    receiver_account: '',
                    amount: '',
                    description: ''
                });
                onTransferSuccess();
            } else {
                setError(data.message || 'Transfer failed');
            }
        } catch (err) {
            setError('Network error. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAmount = (amount) => {
        setFormData(prev => ({
            ...prev,
            amount: amount.toString()
        }));
    };

    return (
        <div className="transfer-form-container">
            <div className="transfer-header">
                <h2>Transfer Funds</h2>
                <div className="balance-display">
                    Available: <span className="balance-amount">${currentBalance.toFixed(2)}</span>
                </div>
            </div>
            
            <form onSubmit={handleSubmit} className="transfer-form">
                <div className="form-group">
                    <label htmlFor="receiver_account">
                        Receiver Account Number
                        <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="receiver_account"
                        name="receiver_account"
                        value={formData.receiver_account}
                        onChange={handleChange}
                        placeholder="Enter account number (e.g., ACC123456789)"
                        disabled={loading}
                        maxLength="20"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="amount">
                        Amount (USD)
                        <span className="required">*</span>
                    </label>
                    <div className="amount-input-container">
                        <span className="currency-symbol">$</span>
                        <input
                            type="number"
                            id="amount"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            min="0.01"
                            max="10000"
                            step="0.01"
                            placeholder="0.00"
                            disabled={loading}
                        />
                    </div>
                    
                    <div className="quick-amounts">
                        <span className="quick-label">Quick Amount:</span>
                        {[10, 50, 100, 500].map(amount => (
                            <button
                                key={amount}
                                type="button"
                                className="quick-amount"
                                onClick={() => handleQuickAmount(amount)}
                                disabled={loading || amount > currentBalance}
                            >
                                ${amount}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="description">Description (Optional)</label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Add a note for this transfer"
                        rows="3"
                        disabled={loading}
                        maxLength="500"
                    />
                    <div className="char-count">
                        {formData.description.length}/500 characters
                    </div>
                </div>

                {error && (
                    <div className="error-message">
                        ⚠️ {error}
                    </div>
                )}
                
                {success && (
                    <div className="success-message">
                        ✅ {success}
                    </div>
                )}

                <div className="form-actions">
                    <button 
                        type="button" 
                        className="secondary-button"
                        onClick={() => setFormData({ receiver_account: '', amount: '', description: '' })}
                        disabled={loading}
                    >
                        Clear
                    </button>
                    <button 
                        type="submit" 
                        className="primary-button"
                        disabled={loading || !formData.receiver_account || !formData.amount}
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Processing...
                            </>
                        ) : (
                            'Transfer Now'
                        )}
                    </button>
                </div>
            </form>
            
            <div className="transfer-security">
                <p className="security-info">
                    🔒 All transfers are secured with bank-grade encryption
                </p>
                <p className="processing-info">
                    ⏱️ Transfers are processed instantly
                </p>
            </div>
        </div>
    );
};

export default TransferForm;