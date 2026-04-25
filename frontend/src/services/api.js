import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userRole', response.data.user.role);
      localStorage.setItem('userName', response.data.user.nom);
      localStorage.setItem('userEmail', response.data.user.email);
    }
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  requestAccess: async (data) => {
    const response = await api.post('/auth/request-access', data);
    return response.data;
  },
  
  changePassword: async ({ currentPassword, newPassword }) => {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
  
  activate: async (token, password) => {
    const response = await api.post('/auth/activate', { token, password });
    return response.data;
  },
  
  logout: () => {
    localStorage.clear();
    window.location.href = '/login';
  },
};

export const dashboardService = {
  getAdmin: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },
  getTresorier: async () => {
    const response = await api.get('/dashboard/tresorier');
    return response.data;
  },
  getProprietaire: async () => {
    const response = await api.get('/dashboard/proprietaire');
    return response.data;
  },
  getEtatFinancier: async (annee) => {
    const response = await api.get(`/dashboard/etat-financier?annee=${annee}`);
    return response.data;
  },
};

export const chargeService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/charges', { params: filters });
    return response.data;
  },
  getMy: async () => {
    const response = await api.get('/charges/moi');
    return response.data;
  },
  generate: async (mois, annee, montant) => {
    const response = await api.post('/charges/generer', { mois, annee, montant });
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/charges', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/charges/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/charges/${id}`);
    return response.data;
  },
};

export const paiementService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/paiements', { params: filters });
    return response.data;
  },
  getMy: async () => {
    const response = await api.get('/paiements/moi');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/paiements', data);
    return response.data;
  },
};

export const depenseService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/depenses', { params: filters });
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/depenses', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/depenses/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/depenses/${id}`);
    return response.data;
  },
};

export const recetteService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/recettes', { params: filters });
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/recettes', data);
    return response.data;
  },
};

export const proprietaireService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/proprietaires', { params: filters });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/proprietaires/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/proprietaires', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/proprietaires/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/proprietaires/${id}`);
    return response.data;
  },
};

export const appartementService = {
  getAll: async () => {
    const response = await api.get('/appartements');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/appartements/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/appartements', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/appartements/${id}`, data);
    return response.data;
  },
};

export const immeubleService = {
  getAll: async () => {
    const response = await api.get('/immeubles');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/immeubles/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/immeubles', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/immeubles/${id}`, data);
    return response.data;
  },
};

export const annonceService = {
  getAll: async () => {
    const response = await api.get('/annonces');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/annonces/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/annonces', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/annonces/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/annonces/${id}`);
    return response.data;
  },
};

export const reclamationService = {
  getAll: async (filters = {}) => {
    const response = await api.get('/reclamations', { params: filters });
    return response.data;
  },
  getMy: async () => {
    const response = await api.get('/reclamations/moi');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/reclamations/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/reclamations', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/reclamations/${id}`, data);
    return response.data;
  },
  addComment: async (id, data) => {
    const response = await api.post(`/reclamations/${id}/comments`, data);
    return response.data;
  },
};

export const messageService = {
  getAll: async () => {
    const response = await api.get('/messages');
    return response.data;
  },
  getConversations: async () => {
    const response = await api.get('/messages/conversations');
    return response.data;
  },
  getByConversation: async (conversationId) => {
    const response = await api.get(`/messages/conversation/${conversationId}`);
    return response.data;
  },
  send: async (data) => {
    const response = await api.post('/messages', data);
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await api.put(`/messages/${id}/read`);
    return response.data;
  },
};

export const parametreService = {
  getAll: async () => {
    const response = await api.get('/parametres');
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/parametres/${id}`, data);
    return response.data;
  },
  getByCle: async (cle) => {
    const response = await api.get(`/parametres/cle/${cle}`);
    return response.data;
  },
};

export const categorieService = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/categories', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};

export const budgetService = {
  getAll: async () => {
    const response = await api.get('/budgets');
    return response.data;
  },
  getBudget: async () => {
    const response = await api.get('/budgets');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/budgets', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/budgets/${id}`, data);
    return response.data;
  },
  getComparaison: async (annee) => {
    const response = await api.get(`/budgets/comparaison?annee=${annee}`);
    return response.data;
  },
};

export const fournisseurService = {
  getAll: async () => {
    const response = await api.get('/fournisseurs');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/fournisseurs', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/fournisseurs/${id}`, data);
    return response.data;
  },
};

export const exportService = {
  exportCharges: async (filters = {}) => {
    const response = await api.get('/exports/charges', { 
      params: filters,
      responseType: 'blob' 
    });
    return response;
  },
  exportDepenses: async (filters = {}) => {
    const response = await api.get('/exports/depenses', { 
      params: filters,
      responseType: 'blob' 
    });
    return response;
  },
  exportImpayes: async () => {
    const response = await api.get('/exports/impayes', { 
      responseType: 'blob' 
    });
    return response;
  },
};

export default api;