-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS crowdsource;
USE crowdsource;

-- User table (extends Django's built-in user)
CREATE TABLE IF NOT EXISTS auth_user (
    id INT AUTO_INCREMENT PRIMARY KEY,
    password VARCHAR(128) NOT NULL,
    last_login DATETIME,
    is_superuser BOOLEAN NOT NULL,
    username VARCHAR(150) NOT NULL UNIQUE,
    first_name VARCHAR(150) NOT NULL,
    last_name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    is_staff BOOLEAN NOT NULL,
    is_active BOOLEAN NOT NULL,
    date_joined DATETIME NOT NULL
);

-- Issues table
CREATE TABLE IF NOT EXISTS issues_issue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open',
    image_url VARCHAR(255),
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    created_by_id INT,
    FOREIGN KEY (created_by_id) REFERENCES auth_user(id)
);

-- Comments table
CREATE TABLE IF NOT EXISTS issues_comment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    issue_id INT NOT NULL,
    user_id INT NOT NULL,
    FOREIGN KEY (issue_id) REFERENCES issues_issue(id),
    FOREIGN KEY (user_id) REFERENCES auth_user(id)
);

-- Votes table
CREATE TABLE IF NOT EXISTS issues_vote (
    id INT AUTO_INCREMENT PRIMARY KEY,
    issue_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (issue_id) REFERENCES issues_issue(id),
    FOREIGN KEY (user_id) REFERENCES auth_user(id),
    UNIQUE KEY unique_vote (issue_id, user_id)
);