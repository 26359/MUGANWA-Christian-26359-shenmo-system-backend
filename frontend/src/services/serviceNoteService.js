import api from '../api/api';

const serviceNoteService = {
  create: async (serviceRequestId, note) => {
    const payload = {
      actionTaken: note.actionTaken,
      details: note.details,
      minutesSpent: Number(note.minutesSpent),
    };
    const response = await api.post('/service-notes/save', payload, {
      params: { serviceRequestId },
    });
    return response.data;
  },

  getByCustomerCode: async (customerCode) => {
    const response = await api.get(`/service-notes/customer/${encodeURIComponent(customerCode)}`);
    return response.data;
  },

  remove: async (id) => {
    const response = await api.delete(`/service-notes/delete/${id}`);
    return response.data;
  },
};

export default serviceNoteService;
