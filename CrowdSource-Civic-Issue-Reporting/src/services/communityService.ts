import { apiFetch } from './api';

export interface CommunityGroup {
  _id: string;
  name: string;
  description: string;
  category: string;
  members: any[];
  memberCount: number;
  groupImage?: string;
  lastActivity: string;
  isJoined?: boolean;
}

export interface CommunityPost {
  _id: string;
  title: string;
  content: string;
  authorId: {
    _id: string;
    fullName: string;
    profileImage?: string;
  };
  likes: number;
  comments: any[];
  createdAt: string;
}

// Create community group
export const createCommunityGroup = (data: Partial<CommunityGroup>) => {
  return apiFetch<{ group: CommunityGroup }>('/community/groups', {
    method: 'POST',
    body: data,
  });
};

// Get all community groups
export const getAllCommunityGroups = (page = 1, limit = 10, category?: string) => {
  let query = `/community/groups?page=${page}&limit=${limit}`;
  if (category) query += `&category=${category}`;

  return apiFetch<{ groups: CommunityGroup[]; total: number }>(query, {
    method: 'GET',
  });
};

// Get single group
export const getCommunityGroupById = (id: string) => {
  return apiFetch<{ group: CommunityGroup }>(`/community/groups/${id}`, {
    method: 'GET',
  });
};

// Join community group
export const joinCommunityGroup = (id: string) => {
  return apiFetch<{ group: CommunityGroup }>(`/community/groups/${id}/join`, {
    method: 'POST',
  });
};

// Leave community group
export const leaveCommunityGroup = (id: string) => {
  return apiFetch<{ group: CommunityGroup }>(`/community/groups/${id}/leave`, {
    method: 'POST',
  });
};

// Create post in group
export const createCommunityPost = (groupId: string, data: Partial<CommunityPost>) => {
  return apiFetch<{ post: CommunityPost }>(`/community/groups/${groupId}/posts`, {
    method: 'POST',
    body: data,
  });
};

// Get group posts
export const getCommunityGroupPosts = (groupId: string, page = 1, limit = 10) => {
  return apiFetch<{ posts: CommunityPost[]; total: number }>(
    `/community/groups/${groupId}/posts?page=${page}&limit=${limit}`,
    {
      method: 'GET',
    }
  );
};

// Like post
export const likeCommunityPost = (postId: string) => {
  return apiFetch<{ likes: number; hasLiked: boolean }>(
    `/community/posts/${postId}/like`,
    {
      method: 'POST',
    }
  );
};
