import { apiFetch } from './api';

export interface Comment {
  _id: string;
  text: string;
  userId: {
    _id: string;
    fullName: string;
    profileImage?: string;
  };
  likes: number;
  createdAt: string;
  isEdited?: boolean;
}

// Get comments on complaint
export const getComments = (complaintId: string, page = 1, limit = 10) => {
  return apiFetch<{ comments: Comment[]; total: number }>(
    `/comments/complaint/${complaintId}?page=${page}&limit=${limit}`,
    {
      method: 'GET',
    }
  );
};

// Create comment
export const createComment = (complaintId: string, text: string) => {
  return apiFetch<{ comment: Comment }>(`/comments/complaint/${complaintId}`, {
    method: 'POST',
    body: { text },
  });
};

// Update comment
export const updateComment = (id: string, text: string) => {
  return apiFetch<{ comment: Comment }>(`/comments/${id}`, {
    method: 'PUT',
    body: { text },
  });
};

// Delete comment
export const deleteComment = (id: string) => {
  return apiFetch(`/comments/${id}`, {
    method: 'DELETE',
  });
};

// Like comment
export const likeComment = (id: string) => {
  return apiFetch<{ likes: number; hasLiked: boolean }>(`/comments/${id}/like`, {
    method: 'POST',
  });
};
