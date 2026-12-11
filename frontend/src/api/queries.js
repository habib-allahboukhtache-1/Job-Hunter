import apiClient from './apiClient';

// --- Jobs API ---
export const fetchJobs = async (status) => {
  const { data } = await apiClient.get('/jobs', {
    params: { status }
  });
  return data;
};
export const fetchJobSummary = async () => {
  const { data } = await apiClient.get('/jobs/summary');
  return data;
};

export const fetchJobById = async (id) => {
  const { data } = await apiClient.get(`/jobs/${id}`);
  return data;
};

export const updateJobStatus = async ({ id, status, stage }) => {
  const payload = {};
  if (status !== undefined) payload.status = status;
  if (stage !== undefined) payload.stage = stage;
  
  const { data } = await apiClient.patch(`/jobs/${id}/status`, payload);
  return data;
};

// --- Digests API ---
export const fetchDigests = async () => {
  const { data } = await apiClient.get('/digests');
  return data;
};

// --- Profile API ---
export const fetchProfile = async () => {