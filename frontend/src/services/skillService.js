import api from '../api/api';

const skillService = {
  getAll: async () => {
    const response = await api.get('/skills/all');
    return response.data;
  },

  getUnused: async () => {
    const response = await api.get('/skills/unused');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/skills/${id}`);
    return response.data;
  },

  create: async (skill) => {
    const response = await api.post('/skills/save', skill);
    return response.data;
  },

  update: async (id, skill) => {
    const response = await api.put(`/skills/update/${id}`, skill);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/skills/delete/${id}`);
    return response.data;
  },
};

export default skillService;
