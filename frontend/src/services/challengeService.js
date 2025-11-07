import { apiClient } from './apiClient.js';

export const createChallenge = (payload) => apiClient.post('/challenges/create', payload);

export const joinChallenge = (challengeId) => apiClient.post(`/challenges/${challengeId}/join`);

export const completeChallenge = (challengeId) => apiClient.post(`/challenges/${challengeId}/complete`);

export const getGroupChallenges = (groupId) => apiClient.get(`/challenges/group/${groupId}`);
