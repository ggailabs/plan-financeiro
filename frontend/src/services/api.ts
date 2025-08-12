import axios from 'axios';
import { User, Transaction, Category, DashboardSummary } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  googleCallback: (googleToken: string) =>
    api.post('/auth/google/callback', { googleToken }),
  
  updatePhoneNumber: (phoneNumber: string) =>
    api.put('/auth/phone', { phoneNumber }),
};

export const transactionsAPI = {
  getDashboardSummary: (month?: number, year?: number) =>
    api.get<DashboardSummary>('/api/dashboard/summary', {
      params: { month, year },
    }),
  
  getTransactions: (params?: {
    month?: number;
    year?: number;
    type?: 'INCOME' | 'EXPENSE';
    categoryId?: string;
    page?: number;
    pageSize?: number;
  }) =>
    api.get<{
      transactions: Transaction[];
      pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      };
    }>('/api/transactions', { params }),
  
  createTransaction: (transaction: Omit<Transaction, 'id'>) =>
    api.post<{ success: boolean; transaction: Transaction }>('/api/transactions', transaction),
  
  getTransaction: (id: string) =>
    api.get<{ transaction: Transaction }>(`/api/transactions/${id}`),
  
  updateTransaction: (id: string, transaction: Partial<Transaction>) =>
    api.put<{ success: boolean; transaction: Transaction }>(`/api/transactions/${id}`, transaction),
  
  deleteTransaction: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/api/transactions/${id}`),
};

export const categoriesAPI = {
  getCategories: () =>
    api.get<{ success: boolean; data: Category[] }>('/api/categories'),
  
  getCategoriesGrouped: () =>
    api.get<{
      success: boolean;
      data: { income: Category[]; expense: Category[] };
    }>('/api/categories/grouped'),
  
  createCategory: (category: Omit<Category, 'id'>) =>
    api.post<{ success: boolean; data: Category }>('/api/categories', category),
  
  updateCategory: (id: string, category: Partial<Category>) =>
    api.put<{ success: boolean; data: Category }>(`/api/categories/${id}`, category),
  
  deleteCategory: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/api/categories/${id}`),
};

export default api;