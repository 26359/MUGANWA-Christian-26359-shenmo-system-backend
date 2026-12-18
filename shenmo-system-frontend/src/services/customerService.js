import api from '../api/api';

const customerService = {
  getAll: async () => {
    const response = await api.get('/customers/all');
    return response.data;
  },

  searchByLastName: async (lastName) => {
    const response = await api.get('/customers/by-last-name', {
      params: { lastName },
    });
    return response.data;
  },

  getOfAgent: async (agentId) => {
    const response = await api.get(`/customers/of-agent/${agentId}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  create: async (customer) => {
    const response = await api.post('/customers/save', customer);
    return response.data;
  },

  update: async (id, customer) => {
    const response = await api.put(`/customers/update/${id}`, customer);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/customers/delete/${id}`);
    return response.data;
  },
};

export default customerService;
