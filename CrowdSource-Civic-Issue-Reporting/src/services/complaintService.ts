import { apiFetch } from './api';

export interface Complaint {
  _id: string;
  complaintId: string;
  title: string;
  description: string;
  category: string;
  location: {
    address: string;
    sector?: string;
    city: string;
  };
  status: 'Open' | 'In Progress' | 'Pending' | 'Resolved';
  priority: 'low' | 'medium' | 'high';
  votes: number;
  hasVoted?: boolean;
  createdBy: {
    _id: string;
    fullName: string;
    profileImage?: string;
  };
  createdAt: string;
  response?: string;
  images?: string[];
}

export interface CreateComplaintData {
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  location: {
    address: string;
    sector?: string;
    city: string;
  };
  images?: File[];
}

// Get all complaints
export const getAllComplaints = (page = 1, limit = 10, filters?: any) => {
  let query = `?page=${page}&limit=${limit}`;
  if (filters?.status) query += `&status=${filters.status}`;
  if (filters?.category) query += `&category=${filters.category}`;
  if (filters?.priority) query += `&priority=${filters.priority}`;
  if (filters?.sortBy) query += `&sortBy=${filters.sortBy}`;

  return apiFetch<{ complaints: Complaint[]; total: number }>(`/complaints${query}`, {
    method: 'GET',
  });
};

// Get single complaint
export const getComplaintById = (id: string) => {
  return apiFetch<{ complaint: Complaint }>(`/complaints/${id}`, {
    method: 'GET',
  });
};

// Create complaint
export const createComplaint = async (data: CreateComplaintData) => {
  // If there are images, create FormData
  let body: any = data;
  
  if (data.images && data.images.length > 0) {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('priority', data.priority);
    formData.append('location', JSON.stringify(data.location));
    
    data.images.forEach((file) => {
      formData.append('images', file);
    });
    
    body = formData;
  }

  return apiFetch<{ complaint: Complaint }>('/complaints', {
    method: 'POST',
    body,
  });
};

// Update complaint
export const updateComplaint = (id: string, data: Partial<Complaint>) => {
  return apiFetch<{ complaint: Complaint }>(`/complaints/${id}`, {
    method: 'PUT',
    body: data,
  });
};

// Delete complaint
export const deleteComplaint = (id: string) => {
  return apiFetch(`/complaints/${id}`, {
    method: 'DELETE',
  });
};

// Vote on complaint
export const voteComplaint = (complaintId: string, voteType = 'upvote') => {
  return apiFetch<{ votes: number; hasVoted: boolean }>(
    `/complaints/${complaintId}/vote`,
    {
      method: 'POST',
      body: { voteType },
    }
  );
};
