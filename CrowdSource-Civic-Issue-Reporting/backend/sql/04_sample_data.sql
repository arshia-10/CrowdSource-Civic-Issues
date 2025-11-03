-- Sample data for testing
USE crowdsource;

-- Insert test users
INSERT INTO auth_user (username, password, first_name, last_name, email, is_staff, is_superuser, is_active, date_joined)
VALUES 
('testuser1', 'pbkdf2_sha256$password1', 'John', 'Doe', 'john@example.com', 0, 0, 1, NOW()),
('testuser2', 'pbkdf2_sha256$password2', 'Jane', 'Smith', 'jane@example.com', 0, 0, 1, NOW());

-- Insert sample issues
INSERT INTO issues_issue (title, description, location, category, status, created_by_id, created_at, updated_at)
VALUES 
('Pothole on Main Street', 'Large pothole causing traffic problems', 'Main St & 5th Ave', 'road_repair', 'open', 1, NOW(), NOW()),
('Broken Streetlight', 'Street light not working for 3 days', '123 Park Avenue', 'lighting', 'open', 2, NOW(), NOW());

-- Insert sample comments
INSERT INTO issues_comment (content, issue_id, user_id, created_at)
VALUES 
('This needs immediate attention', 1, 2, NOW()),
('I noticed this too', 2, 1, NOW());

-- Insert sample votes
INSERT INTO issues_vote (issue_id, user_id, created_at)
VALUES 
(1, 2, NOW()),
(2, 1, NOW());