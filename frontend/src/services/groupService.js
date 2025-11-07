import { apiClient } from './apiClient.js';

export const fetchGroups = () => apiClient.get('/groups');

export const createGroup = (payload) => apiClient.post('/groups/create', payload);

export const joinGroup = (payload) => apiClient.post('/groups/join', payload);

export const getGroupById = (groupId) => apiClient.get(`/groups/${groupId}`);

export const removeGroupMember = (groupId, userId) =>
  apiClient.delete(`/groups/${groupId}/member/${userId}`);
