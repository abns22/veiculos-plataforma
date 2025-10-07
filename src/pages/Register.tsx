import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, User, Building2 } from 'lucide-react';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    userType: 'user' as 'user' | 'company',
    // Dados do usuário
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    // Dados da empresa
    companyName: '',
    cnpj: '',
    companyPhone: '',
    address: '',
    city: '',
    state: '',
    description: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Limpar erro quando usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validações comuns
    if (!formData.email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    // Validações específicas por tipo
    if (formData.userType === 'user') {
      if (!formData.name) {
        newErrors.name = 'Nome é obrigatório';
      }
    } else {
      if (!formData.companyName) {
        newErrors.companyName = 'Nome da empresa é obrigatório';
      }
      if (!formData.cnpj) {
        newErrors.cnpj = 'CNPJ é obrigatório';
      }
      if (!formData.companyPhone) {
        newErrors.companyPhone = 'Telefone é obrigatório';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const data = formData.userType === 'user' 
        ? {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
          }
        : {
            name: formData.companyName,
            email: formData.email,
            password: formData.password,
            phone: formData.companyPhone,
            cnpj: formData.cnpj,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            description: formData.description,
          };

      await register(data, formData.userType);
      navigate('/');
    } catch (error) {
      // Erro já é tratado no contexto
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">V</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">Veículos</span>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Criar nova conta
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Ou{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              entre na sua conta existente
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Tipo de Conta */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Conta
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, userType: 'user' }))}
                  className={`flex items-center justify-center px-4 py-3 border rounded-lg transition-colors ${
                    formData.userType === 'user'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <User className="h-5 w-5 mr-2" />
                  Usuário
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, userType: 'company' }))}
                  className={`flex items-center justify-center px-4 py-3 border rounded-lg transition-colors ${
                    formData.userType === 'company'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Building2 className="h-5 w-5 mr-2" />
                  Empresa
                </button>
              </div>
            </div>

            {/* Nome */}
            <div>
              <label htmlFor={formData.userType === 'user' ? 'name' : 'companyName'} className="block text-sm font-medium text-gray-700">
                {formData.userType === 'user' ? 'Nome completo' : 'Nome da empresa'} *
              </label>
              <input
                id={formData.userType === 'user' ? 'name' : 'companyName'}
                name={formData.userType === 'user' ? 'name' : 'companyName'}
                type="text"
                value={formData.userType === 'user' ? formData.name : formData.companyName}
                onChange={handleChange}
                className={`input mt-1 ${errors[formData.userType === 'user' ? 'name' : 'companyName'] ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder={formData.userType === 'user' ? 'Seu nome completo' : 'Nome da empresa'}
              />
              {errors[formData.userType === 'user' ? 'name' : 'companyName'] && (
                <p className="mt-1 text-sm text-red-600">{errors[formData.userType === 'user' ? 'name' : 'companyName']}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className={`input mt-1 ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder="seu@email.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* CNPJ (apenas para empresa) */}
            {formData.userType === 'company' && (
              <div>
                <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700">
                  CNPJ *
                </label>
                <input
                  id="cnpj"
                  name="cnpj"
                  type="text"
                  value={formData.cnpj}
                  onChange={handleChange}
                  className={`input mt-1 ${errors.cnpj ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="00.000.000/0000-00"
                />
                {errors.cnpj && (
                  <p className="mt-1 text-sm text-red-600">{errors.cnpj}</p>
                )}
              </div>
            )}

            {/* Telefone */}
            <div>
              <label htmlFor={formData.userType === 'user' ? 'phone' : 'companyPhone'} className="block text-sm font-medium text-gray-700">
                Telefone {formData.userType === 'company' && '*'}
              </label>
              <input
                id={formData.userType === 'user' ? 'phone' : 'companyPhone'}
                name={formData.userType === 'user' ? 'phone' : 'companyPhone'}
                type="tel"
                value={formData.userType === 'user' ? formData.phone : formData.companyPhone}
                onChange={handleChange}
                className={`input mt-1 ${errors[formData.userType === 'user' ? 'phone' : 'companyPhone'] ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder="(11) 99999-9999"
              />
              {errors[formData.userType === 'user' ? 'phone' : 'companyPhone'] && (
                <p className="mt-1 text-sm text-red-600">{errors[formData.userType === 'user' ? 'phone' : 'companyPhone']}</p>
              )}
            </div>

            {/* Endereço (apenas para empresa) */}
            {formData.userType === 'company' && (
              <>
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Endereço
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={formData.address}
                    onChange={handleChange}
                    className="input mt-1"
                    placeholder="Rua, número, bairro"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                      Cidade
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      value={formData.city}
                      onChange={handleChange}
                      className="input mt-1"
                      placeholder="São Paulo"
                    />
                  </div>
                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                      Estado
                    </label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      value={formData.state}
                      onChange={handleChange}
                      className="input mt-1"
                      placeholder="SP"
                      maxLength={2}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Descrição da empresa
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input mt-1"
                    rows={3}
                    placeholder="Conte um pouco sobre sua empresa..."
                  />
                </div>
              </>
            )}

            {/* Senha */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Senha *
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input pr-10 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Confirmar Senha */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirmar Senha *
              </label>
              <div className="mt-1 relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`input pr-10 ${errors.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Digite a senha novamente"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                'Criar Conta'
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Já tem uma conta?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Entre aqui
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
