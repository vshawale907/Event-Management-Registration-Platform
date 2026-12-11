import apiClient from './client';

export const getDashboard = async () => {
  const { data } = await apiClient.get('/org/dashboard');
  return data.data;
};

export const uploadAsset = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post('/org/uploads', formData);
  return data.data;
};
