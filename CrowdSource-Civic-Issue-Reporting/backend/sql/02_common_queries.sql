-- Get all issues with their creator's information
SELECT i.*, u.username, u.first_name, u.last_name
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
ORDER BY i.created_at DESC;

-- Get all issues for a specific category
SELECT i.*, u.username
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
WHERE i.category = 'road_repair'
ORDER BY i.created_at DESC;

-- Get issues by status with vote count
SELECT i.*, 
       COUNT(DISTINCT v.id) as vote_count,
       COUNT(DISTINCT c.id) as comment_count
FROM issues_issue i
LEFT JOIN issues_vote v ON i.id = v.issue_id
LEFT JOIN issues_comment c ON i.id = c.issue_id
WHERE i.status = 'open'
GROUP BY i.id
ORDER BY vote_count DESC;

-- Get user profile with their issue and comment counts
SELECT u.username,
       COUNT(DISTINCT i.id) as issues_created,
       COUNT(DISTINCT c.id) as comments_made,
       COUNT(DISTINCT v.id) as votes_cast
FROM auth_user u
LEFT JOIN issues_issue i ON u.id = i.created_by_id
LEFT JOIN issues_comment c ON u.id = c.user_id
LEFT JOIN issues_vote v ON u.id = v.user_id
WHERE u.id = [user_id]
GROUP BY u.id;