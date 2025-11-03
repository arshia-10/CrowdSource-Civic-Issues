-- Test queries to verify the application is working correctly
USE crowdsource;

-- 1. Verify user registration
SELECT username, email, is_active
FROM auth_user
ORDER BY id DESC
LIMIT 5;

-- 2. Check issue creation
SELECT i.title, i.status, u.username as created_by
FROM issues_issue i
JOIN auth_user u ON i.created_by_id = u.id
ORDER BY i.created_at DESC
LIMIT 5;

-- 3. Verify comment system
SELECT c.content, i.title as issue_title, u.username as commented_by
FROM issues_comment c
JOIN issues_issue i ON c.issue_id = i.id
JOIN auth_user u ON c.user_id = u.id
ORDER BY c.created_at DESC
LIMIT 5;

-- 4. Check voting system
SELECT i.title, COUNT(v.id) as vote_count
FROM issues_issue i
LEFT JOIN issues_vote v ON i.id = v.issue_id
GROUP BY i.id
ORDER BY vote_count DESC;

-- 5. User activity summary
SELECT 
    u.username,
    COUNT(DISTINCT i.id) as issues_created,
    COUNT(DISTINCT c.id) as comments_made,
    COUNT(DISTINCT v.id) as votes_cast
FROM auth_user u
LEFT JOIN issues_issue i ON u.id = i.created_by_id
LEFT JOIN issues_comment c ON u.id = c.user_id
LEFT JOIN issues_vote v ON u.id = v.user_id
GROUP BY u.id
ORDER BY issues_created DESC;