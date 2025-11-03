-- Add indexes for better query performance
USE crowdsource;

-- Add index for faster category lookups
CREATE INDEX idx_issue_category ON issues_issue(category);

-- Add index for faster status lookups
CREATE INDEX idx_issue_status ON issues_issue(status);

-- Add index for faster created_at sorting
CREATE INDEX idx_issue_created_at ON issues_issue(created_at);

-- Add composite index for vote counting
CREATE INDEX idx_vote_issue_user ON issues_vote(issue_id, user_id);

-- Add index for faster comment lookups
CREATE INDEX idx_comment_issue ON issues_comment(issue_id);

-- Add index for user activity lookups
CREATE INDEX idx_comment_user ON issues_comment(user_id);