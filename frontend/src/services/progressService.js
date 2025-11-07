import { apiClient } from './apiClient.js';

export const logProgress = (payload) => apiClient.post('/progress/log', payload);

export const getGroupProgress = (groupId) => apiClient.get(`/progress/group/${groupId}`);

export const getGroupSummary = (groupId) => apiClient.get(`/progress/group/${groupId}/summary`);

export const getUserProgress = (userId) => apiClient.get(`/progress/user/${userId}`);
