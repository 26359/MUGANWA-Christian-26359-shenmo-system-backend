import api from '../api/api';

const serviceRequestService = {
  getAll: async () => {
    const response = await api.get('/service-requests/all');
    return response.data;
  },

  getByStatus: async (status) => {
    const response = await api.get('/service-requests/by-status', {
      params: { status },
    });
    return response.data;
  },

  getBetween: async (start, end) => {
    const response = await api.get('/service-requests/between', {
      params: { start, end },
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/service-requests/${id}`);
    return response.data;
  },

  create: async (serviceRequest) => {
    const response = await api.post('/service-requests/save', serviceRequest);
    return response.data;
  },

  update: async (id, serviceRequest) => {
    const response = await api.put(`/service-requests/update/${id}`, serviceRequest);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/service-requests/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/service-requests/delete/${id}`);
    return response.data;
  },

  getStatsByStatus: async () => {
    const response = await api.get('/service-requests/stats/by-status');
    return response.data;
  },

  getPage: async (page = 0, size = 10, sort = 'requestDate,desc') => {
    const response = await api.get('/service-requests/page', {
      params: { page, size, sort },
    });
    return response.data;
  },

  cancelDay: async (agentId, date) => {
    const response = await api.patch('/service-requests/cancel-day', null, {
      params: { agentId, date },
    });
    return response.data;
  },
};

export default serviceRequestService;
