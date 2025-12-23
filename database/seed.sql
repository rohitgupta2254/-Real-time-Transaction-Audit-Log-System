USE transaction_db;

-- Clear existing data
DELETE FROM transactions;
DELETE FROM accounts;
DELETE FROM users;
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE accounts AUTO_INCREMENT = 1;
ALTER TABLE transactions AUTO_INCREMENT = 1;

-- Insert test users (password is 'password123' for all)
INSERT INTO users (username, email, password_hash, full_name) VALUES
('john_doe', 'john@example.com', '$2a$10$GvQwbIE9BKOZN51C5Ccu7.pVDvJ7/WoBR.685UMB6..WQghCHIXrO', 'John Doe'),
('jane_smith', 'jane@example.com', '$2a$10$GvQwbIE9BKOZN51C5Ccu7.pVDvJ7/WoBR.685UMB6..WQghCHIXrO', 'Jane Smith'),
('bob_wilson', 'bob@example.com', '$2a$10$GvQwbIE9BKOZN51C5Ccu7.pVDvJ7/WoBR.685UMB6..WQghCHIXrO', 'Bob Wilson'),
('alice_johnson', 'alice@example.com', '$2a$10$GvQwbIE9BKOZN51C5Ccu7.pVDvJ7/WoBR.685UMB6..WQghCHIXrO', 'Alice Johnson'),
('admin_user', 'admin@example.com', '$2a$10$GvQwbIE9BKOZN51C5Ccu7.pVDvJ7/WoBR.685UMB6..WQghCHIXrO', 'Admin User');

-- Insert accounts for users
INSERT INTO accounts (user_id, account_number, balance) VALUES
(1, 'ACC100001', 5000.00),
(2, 'ACC100002', 3000.00),
(3, 'ACC100003', 7000.00),
(4, 'ACC100004', 2500.00),
(5, 'ACC100005', 10000.00);

-- Insert sample transactions
INSERT INTO transactions (transaction_id, sender_account, receiver_account, amount, status, description, completed_at) VALUES
(UUID(), 'ACC100001', 'ACC100002', 100.00, 'COMPLETED', 'Lunch payment', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(UUID(), 'ACC100002', 'ACC100003', 250.50, 'COMPLETED', 'Book purchase', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(UUID(), 'ACC100003', 'ACC100001', 500.00, 'COMPLETED', 'Gift', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(UUID(), 'ACC100001', 'ACC100004', 75.25, 'COMPLETED', 'Coffee', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(UUID(), 'ACC100004', 'ACC100005', 1000.00, 'COMPLETED', 'Loan repayment', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(UUID(), 'ACC100005', 'ACC100002', 300.00, 'PENDING', 'Pending transfer', NULL),
(UUID(), 'ACC100002', 'ACC100001', 150.00, 'FAILED', 'Insufficient funds', NULL);

-- Create view for transaction summary
CREATE OR REPLACE VIEW transaction_summary AS
SELECT 
    DATE(created_at) as transaction_date,
    COUNT(*) as total_transactions,
    SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) as total_completed,
    SUM(CASE WHEN status = 'FAILED' THEN amount ELSE 0 END) as total_failed,
    AVG(amount) as average_amount
FROM transactions
GROUP BY DATE(created_at);

-- Create view for user account overview
CREATE OR REPLACE VIEW user_account_overview AS
SELECT 
    u.id as user_id,
    u.username,
    u.email,
    u.full_name,
    a.account_number,
    a.balance,
    a.currency,
    (SELECT COUNT(*) FROM transactions t WHERE t.sender_account = a.account_number) as sent_count,
    (SELECT COUNT(*) FROM transactions t WHERE t.receiver_account = a.account_number) as received_count,
    (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.sender_account = a.account_number AND t.status = 'COMPLETED') as total_sent,
    (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.receiver_account = a.account_number AND t.status = 'COMPLETED') as total_received
FROM users u
JOIN accounts a ON u.id = a.user_id
WHERE u.is_active = TRUE AND a.is_active = TRUE;