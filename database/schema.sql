-- Create database
CREATE DATABASE IF NOT EXISTS transaction_db;
USE transaction_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    account_number VARCHAR(20) UNIQUE NOT NULL,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_account_number (account_number),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transactions table (audit log)
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id VARCHAR(36) UNIQUE NOT NULL,
    sender_account VARCHAR(20) NOT NULL,
    receiver_account VARCHAR(20) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',
    description TEXT,
    completed_at TIMESTAMP NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sender_account (sender_account),
    INDEX idx_receiver_account (receiver_account),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_completed_at (completed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create stored procedure for secure transfer
DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS transfer_funds(
    IN p_sender_account VARCHAR(20),
    IN p_receiver_account VARCHAR(20),
    IN p_amount DECIMAL(15, 2),
    IN p_description TEXT,
    OUT p_success BOOLEAN,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_sender_balance DECIMAL(15, 2);
    DECLARE v_sender_active BOOLEAN;
    DECLARE v_receiver_active BOOLEAN;
    DECLARE v_transaction_id VARCHAR(36);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Transaction failed due to system error';
    END;
    
    START TRANSACTION;
    
    -- Check sender account and lock for update
    SELECT balance, is_active INTO v_sender_balance, v_sender_active
    FROM accounts 
    WHERE account_number = p_sender_account 
    FOR UPDATE;
    
    IF v_sender_balance IS NULL THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Sender account not found';
        LEAVE TRANSFER;
    END IF;
    
    IF NOT v_sender_active THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Sender account is inactive';
        LEAVE TRANSFER;
    END IF;
    
    -- Check receiver account and lock for update
    SELECT is_active INTO v_receiver_active
    FROM accounts 
    WHERE account_number = p_receiver_account 
    FOR UPDATE;
    
    IF v_receiver_active IS NULL THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Receiver account not found';
        LEAVE TRANSFER;
    END IF;
    
    IF NOT v_receiver_active THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Receiver account is inactive';
        LEAVE TRANSFER;
    END IF;
    
    -- Check if sender has sufficient balance
    IF v_sender_balance < p_amount THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Insufficient funds';
        LEAVE TRANSFER;
    END IF;
    
    -- Check if transferring to same account
    IF p_sender_account = p_receiver_account THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Cannot transfer to same account';
        LEAVE TRANSFER;
    END IF;
    
    -- Perform the transfer
    UPDATE accounts 
    SET balance = balance - p_amount,
        updated_at = CURRENT_TIMESTAMP
    WHERE account_number = p_sender_account;
    
    UPDATE accounts 
    SET balance = balance + p_amount,
        updated_at = CURRENT_TIMESTAMP
    WHERE account_number = p_receiver_account;
    
    -- Generate transaction ID
    SET v_transaction_id = UUID();
    
    -- Create audit log
    INSERT INTO transactions (
        transaction_id,
        sender_account,
        receiver_account,
        amount,
        currency,
        status,
        description,
        completed_at
    ) VALUES (
        v_transaction_id,
        p_sender_account,
        p_receiver_account,
        p_amount,
        'USD',
        'COMPLETED',
        p_description,
        CURRENT_TIMESTAMP
    );
    
    COMMIT;
    
    SET p_success = TRUE;
    SET p_message = 'Transfer successful';
    
END$$
DELIMITER ;