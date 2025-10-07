import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://your-username.pythonanywhere.com/api' 
    : 'http://localhost:5000/api');

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor para adicionar token automaticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Serviços específicos
export const authService = {
  login: (email: string, password: string, type: 'user' | 'company') => {
    const endpoint = type === 'user' ? '/auth/login/user' : '/auth/login/company';
    return api.post(endpoint, { email, password });
  },
  
  register: (data: any, type: 'user' | 'company') => {
    const endpoint = type === 'user' ? '/auth/register/user' : '/auth/register/company';
    return api.post(endpoint, data);
  },
  
  getCurrentUser: () => api.get('/auth/me'),
  
  logout: () => api.post('/auth/logout'),
};

export const vehicleService = {
  getVehicles: (params?: any) => api.get('/vehicles', { params }),
  
  getVehicle: (id: number) => api.get(`/vehicles/${id}`),
  
  createVehicle: (data: any) => api.post('/vehicles', data),
  
  updateVehicle: (id: number, data: any) => api.put(`/vehicles/${id}`, data),
  
  deleteVehicle: (id: number) => api.delete(`/vehicles/${id}`),
  
  contactVehicle: (id: number, data: any) => api.post(`/vehicles/${id}/contact`, data),
  
  contactWhatsapp: (id: number) => api.post(`/vehicles/${id}/whatsapp`),
  
  getUserVehicles: (params?: any) => api.get('/vehicles/user', { params }),
};

export const companyService = {
  getCompanies: (params?: any) => api.get('/companies', { params }),
  
  getCompany: (id: number) => api.get(`/companies/${id}`),
  
  getCompanyVehicles: (id: number, params?: any) => api.get(`/companies/${id}/vehicles`, { params }),
  
  getCompanyProfile: () => api.get('/companies/profile'),
  
  updateCompanyProfile: (data: any) => api.put('/companies/profile', data),
  
  getCompanyDashboard: () => api.get('/companies/dashboard'),
  
  getCompanyContacts: (params?: any) => api.get('/companies/contacts', { params }),
  
  updateContactStatus: (contactId: number, status: string) => 
    api.put(`/companies/contacts/${contactId}/status`, { status }),
};

export const searchService = {
  searchVehicles: (params?: any) => api.get('/search/vehicles', { params }),
  
  getSearchFilters: () => api.get('/search/filters'),
  
  getSearchSuggestions: (query: string) => api.get('/search/suggestions', { params: { q: query } }),
};


export const contactService = {
  getContacts: (params?: any) => api.get('/contacts', { params }),
  
  getContact: (id: number) => api.get(`/contacts/${id}`),
  
  updateContact: (id: number, data: any) => api.put(`/contacts/${id}`, data),
  
  deleteContact: (id: number) => api.delete(`/contacts/${id}`),
  
  getContactStats: () => api.get('/contacts/stats'),
};

export const propertyService = {
  getProperties: (params?: any) => api.get('/search/properties', { params }),
  
  getProperty: (id: number) => api.get(`/properties/${id}`),
  
  createProperty: (data: any) => api.post('/properties', data),
  
  updateProperty: (id: number, data: any) => api.put(`/properties/${id}`, data),
  
  deleteProperty: (id: number) => api.delete(`/properties/${id}`),
  
  getCompanyProperties: (companyId: number, params?: any) => api.get(`/properties/company/${companyId}`, { params }),
  
  contactWhatsapp: (id: number) => api.post(`/properties/${id}/whatsapp`),
};


// Serviço para patrocinadores
export const sponsorService = {
  getSponsors: async (): Promise<any> => {
    const response = await api.get('/sponsors');
    return response.data.sponsors;
  },
  getSponsorById: async (id: number): Promise<any> => {
    const response = await api.get(`/sponsors/${id}`);
    return response.data.sponsor;
  },
  createSponsor: async (sponsorData: FormData): Promise<any> => {
    const response = await api.post('/sponsors', sponsorData);
    return response.data.sponsor;
  },
  updateSponsor: async (id: number, sponsorData: FormData): Promise<any> => {
    const response = await api.put(`/sponsors/${id}`, sponsorData);
    return response.data.sponsor;
  },
  deleteSponsor: async (id: number): Promise<void> => {
    await api.delete(`/sponsors/${id}`);
  }
};

// Serviço para denúncias
export const reportService = {
  // Criar uma nova denúncia
  createReport: async (data: any): Promise<any> => {
    const response = await api.post('/reports', data);
    return response.data.report;
  },
  
  // Obter todas as denúncias (apenas admin)
  getReports: async (params?: any): Promise<any> => {
    const response = await api.get('/reports', { params });
    return response.data.reports;
  },
  
  // Obter detalhes de uma denúncia específica (apenas admin)
  getReport: async (id: number): Promise<any> => {
    const response = await api.get(`/reports/${id}`);
    return response.data.report;
  },
  
  // Atualizar o status de uma denúncia (apenas admin)
  updateReportStatus: async (id: number, status: string, adminNotes?: string): Promise<any> => {
    const response = await api.put(`/reports/${id}/status`, { status, admin_notes: adminNotes });
    return response.data.report;
  }
};

// Serviços para Terrenos
export const landService = {
  getLands: async (params?: {
    page?: number;
    per_page?: number;
    min_price?: number;
    max_price?: number;
    min_area?: number;
    max_area?: number;
    zoning?: string;
    status?: string;
  }) => {
    const response = await api.get('/lands', { params });
    return response.data;
  },

  getLand: async (id: number) => {
    const response = await api.get(`/lands/${id}`);
    return response.data.land;
  },

  createLand: async (formData: FormData) => {
    const response = await api.post('/lands', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.land;
  },

  updateLand: async (id: number, formData: FormData) => {
    const response = await api.put(`/lands/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.land;
  },

  deleteLand: async (id: number) => {
    const response = await api.delete(`/lands/${id}`);
    return response.data;
  },

  incrementWhatsAppContact: async (id: number) => {
    const response = await api.post(`/lands/${id}/whatsapp`);
    return response.data;
  },

  getCompanyLands: async (companyId: number, params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }) => {
    const response = await api.get(`/lands/company/${companyId}`, { params });
    return response.data;
  }
};

// Serviços para Imóveis
export const realEstateService = {
  getRealEstates: async (params?: {
    page?: number;
    per_page?: number;
    min_price?: number;
    max_price?: number;
    property_type?: string;
    min_bedrooms?: number;
    min_bathrooms?: number;
  }) => {
    const response = await api.get('/real-estates', { params });
    return response.data;
  },

  getRealEstate: async (id: number) => {
    const response = await api.get(`/real-estates/${id}`);
    return response.data.real_estate;
  },

  createRealEstate: async (formData: FormData) => {
    const response = await api.post('/real-estates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.real_estate;
  },

  updateRealEstate: async (id: number, formData: FormData) => {
    const response = await api.put(`/real-estates/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.real_estate;
  },

  deleteRealEstate: async (id: number) => {
    const response = await api.delete(`/real-estates/${id}`);
    return response.data;
  },

  incrementWhatsAppContact: async (id: number) => {
    const response = await api.post(`/real-estates/${id}/whatsapp`);
    return response.data;
  },

  getCompanyRealEstates: async (companyId: number, params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }) => {
    const response = await api.get(`/real-estates/company/${companyId}`, { params });
    return response.data;
  }
};

// Serviços para Avaliações
export const reviewService = {
  createReview: async (reviewData: {
    rating: number;
    title?: string;
    comment: string;
    reviewed_company_id?: number;
    reviewed_user_id?: number;
    is_verified?: boolean;
  }) => {
    const response = await api.post('/reviews', reviewData);
    return response.data.review;
  },

  getCompanyReviews: async (companyId: number, params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }) => {
    const response = await api.get(`/reviews/company/${companyId}`, { params });
    return response.data;
  },

  getUserReviews: async (userId: number, params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }) => {
    const response = await api.get(`/reviews/user/${userId}`, { params });
    return response.data;
  },

  reportReview: async (reviewId: number, reportData: {
    reason: string;
    description?: string;
  }) => {
    const response = await api.post(`/reviews/${reviewId}/report`, reportData);
    return response.data;
  },

  requestReviewRemoval: async (reviewId: number, reason?: string) => {
    const response = await api.post(`/reviews/${reviewId}/request-removal`, {
      reason: reason || 'Solicitação de remoção de avaliação'
    });
    return response.data;
  },

  getModerationQueue: async (params?: {
    page?: number;
    per_page?: number;
    status?: string;
  }) => {
    const response = await api.get('/reviews/moderation', { params });
    return response.data;
  },

  moderateReview: async (reviewId: number, moderationData: {
    action: 'approve' | 'reject' | 'delete';
    reason?: string;
  }) => {
    const response = await api.post(`/reviews/${reviewId}/moderate`, moderationData);
    return response.data;
  }
};

// Serviços para Favoritos
export const favoriteService = {
  addToFavorites: async (data: {
    content_id: number;
    content_type: 'vehicle' | 'land' | 'real_estate';
  }) => {
    const response = await api.post('/favorites', data);
    return response.data;
  },

  removeFromFavorites: async (data: {
    id: number;
    content_type: 'vehicle' | 'land' | 'real_estate';
  }) => {
    const response = await api.delete(`/favorites/${data.id}`, {
      data: { content_type: data.content_type }
    });
    return response.data;
  },

  getFavorites: async (params?: {
    page?: number;
    per_page?: number;
    content_type?: string;
  }) => {
    const response = await api.get('/favorites', { params });
    return response.data;
  },

  isFavorited: async (contentId: number, contentType: string) => {
    const response = await api.get(`/favorites/check/${contentId}/${contentType}`);
    return response.data.is_favorited;
  }
};

// Serviços para Estatísticas
export const statsService = {
  getCompanyStats: async (companyId: number) => {
    const response = await api.get(`/companies/${companyId}/stats`);
    return response.data;
  },

  getUserStats: async (userId: number) => {
    const response = await api.get(`/users/${userId}/stats`);
    return response.data;
  }
};

// Exportar vipService
export { vipService } from './vipService';