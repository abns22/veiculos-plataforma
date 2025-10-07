import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthContextType, User, Company } from '../types';
import { api } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | Company | null>(null);
  const [userType, setUserType] = useState<'user' | 'company' | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      fetchUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me');
      const { type, data } = response.data;
      
      setUser(data);
      setUserType(type);
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, type: 'user' | 'company') => {
    try {
      const endpoint = type === 'user' ? '/auth/login/user' : '/auth/login/company';
      const response = await api.post(endpoint, { email, password });
      
      const { token: newToken, user: userData, company: companyData } = response.data;
      
      setToken(newToken);
      setUser(userData || companyData);
      setUserType(type);
      
      localStorage.setItem('token', newToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      toast.success('Login realizado com sucesso!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao fazer login';
      toast.error(message);
      throw error;
    }
  };

  const register = async (data: any, type: 'user' | 'company') => {
    try {
      const endpoint = type === 'user' ? '/auth/register/user' : '/auth/register/company';
      const response = await api.post(endpoint, data);
      
      const { token: newToken, user: userData, company: companyData } = response.data;
      
      setToken(newToken);
      setUser(userData || companyData);
      setUserType(type);
      
      localStorage.setItem('token', newToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      
      toast.success('Cadastro realizado com sucesso!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao fazer cadastro';
      toast.error(message);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    setToken(null);
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    toast.success('Logout realizado com sucesso!');
  };

  const value: AuthContextType = {
    user,
    userType,
    token,
    login,
    register,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
