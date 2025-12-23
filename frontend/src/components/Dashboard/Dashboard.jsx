import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import TransferForm from './TransferForm';
import BalanceDisplay from './BalanceDisplay';
import TransactionHistory from './TransactionHistory';
import Header from '../Layout/Header';
import './Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchBalance = async () => {
        try {
            const response = await fetch('/api/transactions/balance', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.success) {
                // Sequelize/MySQL returns DECIMAL as string — convert to number
                setBalance(parseFloat(data.data.balance) || 0);
            }
        } catch (error) {
            console.error('Error fetching balance:', error);
            setError('Failed to fetch balance');
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/transactions/history', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setTransactions(data.data);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
            setError('Failed to fetch transactions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await Promise.all([
                fetchBalance(),
                fetchTransactions()
            ]);
        };
        loadData();
    }, []);

    const handleTransferSuccess = () => {
        // Update balance and transactions after successful transfer
        fetchBalance();
        fetchTransactions();
    };

    const handleRefresh = () => {
        setLoading(true);
        fetchTransactions();
        fetchBalance();
    };

    return (
        <div className="dashboard">
            <Header user={user} onLogout={logout} />
            
            <div className="dashboard-content">
                {error && (
                    <div className="error-alert">
                        {error}
                        <button onClick={() => setError('')} className="close-error">&times;</button>
                    </div>
                )}
                
                <div className="welcome-section">
                    <h1>Welcome, {user?.full_name}!</h1>
                    <p className="account-info">
                        Account: {user?.account?.account_number}
                    </p>
                </div>
                
                <div className="dashboard-grid">
                    <div className="dashboard-section">
                        <BalanceDisplay balance={balance} />
                    </div>
                    
                    <div className="dashboard-section">
                        <TransferForm 
                            onTransferSuccess={handleTransferSuccess} 
                            currentBalance={balance}
                        />
                    </div>
                </div>
                
                <div className="dashboard-section full-width">
                    <TransactionHistory 
                        transactions={transactions}
                        loading={loading}
                        onRefresh={handleRefresh}
                    />
                </div>
            </div>
            
            <div className="dashboard-footer">
                <p>Transaction System &copy; {new Date().getFullYear()}</p>
                <p className="security-note">
                    🔒 Secure & Encrypted Transactions
                </p>
            </div>
        </div>
    );
};

export default Dashboard;