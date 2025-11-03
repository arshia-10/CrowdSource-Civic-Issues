-- Monitoring & verification queries for newly lodged complaints
USE crowdsource;

-- 1) Show most recent complaints (use after lodging a complaint to see it appear)
SELECT i.id, i.title, i.description, i.location, i.category, i.status, u.username AS reported_by, i.created_at
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
ORDER BY i.created_at DESC
LIMIT 20;

-- 2) Find a complaint by exact id (replace :ID)
SELECT i.*, u.username AS reported_by
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
WHERE i.id = :ID;

-- 3) Find complaints created in the last N minutes (replace 10 with the minutes you want)
SELECT i.id, i.title, i.created_at, u.username AS reported_by
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
WHERE i.created_at >= NOW() - INTERVAL 10 MINUTE
ORDER BY i.created_at DESC;

-- 4) Find complaints by a username (replace 'someuser')
SELECT i.id, i.title, i.status, i.created_at
FROM issues_issue i
JOIN auth_user u ON i.created_by_id = u.id
WHERE u.username = 'someuser'
ORDER BY i.created_at DESC;

-- 5) Find complaints by location (partial match)
SELECT i.id, i.title, i.location, i.status, i.created_at
FROM issues_issue i
WHERE i.location LIKE '%Main St%'
ORDER BY i.created_at DESC;

-- 6) Check comments and votes for a specific complaint id (replace :ID)
SELECT i.id, i.title, i.status, u.username as reported_by, COUNT(DISTINCT v.id) as votes
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
LEFT JOIN issues_vote v ON i.id = v.issue_id
WHERE i.id = :ID
GROUP BY i.id;

SELECT c.id, c.content, cu.username as commented_by, c.created_at
FROM issues_comment c
JOIN auth_user cu ON c.user_id = cu.id
WHERE c.issue_id = :ID
ORDER BY c.created_at;

-- 7) Export recent complaints to CSV (server-side OUTFILE). Requires MySQL server filesystem write permission to the specified path.
-- Replace 'C:/tmp/recent_complaints.csv' with a path your MySQL server can write to.
SELECT i.id, i.title, i.description, i.status, i.location, u.username AS reported_by, i.created_at
INTO OUTFILE 'C:/tmp/recent_complaints.csv'
FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n'
FROM issues_issue i
LEFT JOIN auth_user u ON i.created_by_id = u.id
WHERE i.created_at >= NOW() - INTERVAL 1 DAY;

-- 8) Client-side CSV export using mysql CLI (recommended when OUTFILE is not allowed):
-- Run this from a shell on the client machine where mysql is available and redirect output to a file.
-- Example (PowerShell):
-- mysql -u root -p'YOURPASSWORD' --batch --raw -e "USE crowdsource; SELECT i.id, i.title, i.description, i.status, i.location, u.username, i.created_at FROM issues_issue i LEFT JOIN auth_user u ON i.created_by_id = u.id WHERE i.created_at >= NOW() - INTERVAL 1 DAY;" > recent_complaints.tsv
-- Convert TSV to CSV or open in Excel (tab-separated).

-- 9) Quick health check - counts
SELECT 
  (SELECT COUNT(*) FROM issues_issue) AS total_complaints,
  (SELECT COUNT(*) FROM issues_comment) AS total_comments,
  (SELECT COUNT(*) FROM issues_vote) AS total_votes;
