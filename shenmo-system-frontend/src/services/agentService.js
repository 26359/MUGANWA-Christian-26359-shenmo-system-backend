import api from '../api/api';

const agentService = {
  getAll: async () => {
    const response = await api.get('/agents/all');
    return response.data;
  },

  getBySkill: async (name) => {
    const response = await api.get('/agents/by-skill', {
      params: { name },
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/agents/${id}`);
    return response.data;
  },

  create: async (agent) => {
    const response = await api.post('/agents/save', agent);
    return response.data;
  },

  update: async (id, agent) => {
    const response = await api.put(`/agents/update/${id}`, agent);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/agents/delete/${id}`);
    return response.data;
  },

  addSkill: async (agentId, skillId) => {
    const response = await api.put(`/agents/${agentId}/skills/${skillId}`);
    return response.data;
  },

  changeCounter: async (agentId, counterNumber) => {
    const response = await api.patch(`/agents/${agentId}/counter`, null, {
      params: { counterNumber: Number(counterNumber) },
    });
    return response.data;
  },
};

export default agentService;
