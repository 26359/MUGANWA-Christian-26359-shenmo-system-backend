import api from '../api/api';

const counterService = {
  getAll: async () => {
    const response = await api.get('/counters/all');
    return response.data;
  },

  getFree: async () => {
    const response = await api.get('/counters/free');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/counters/${id}`);
    return response.data;
  },

  create: async (counter) => {
    const payload = {
      ...counter,
      counterNumber: Number(counter.counterNumber),
    };
    const response = await api.post('/counters/save', payload);
    return response.data;
  },

  update: async (id, counter) => {
    const payload = {
      ...counter,
      counterNumber: Number(counter.counterNumber),
    };
    const response = await api.put(`/counters/update/${id}`, payload);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/counters/delete/${id}`);
    return response.data;
  },
};

export default counterService;
