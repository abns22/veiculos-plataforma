import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sponsor } from '../types';
import { sponsorService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { FaEdit, FaTrash, FaPlus, FaCheck, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SponsorManagement: React.FC = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    description: '',
    category: 'sponsor' as 'official' | 'sponsor',
    logo: null as File | null,
    is_active: true
  });
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Verificar se o usuário é o admin específico (alfredo_gi@hotmail.com)
  useEffect(() => {
    if (!user || !('is_admin' in user) || !user.is_admin) {
      navigate('/dashboard');
      return;
    }
    
    // Verificar se é o admin específico autorizado
    if (user.email !== 'alfredo_gi@hotmail.com') {
      toast.error('Apenas o administrador autorizado pode gerenciar patrocinadores');
      navigate('/admin');
    }
  }, [user, navigate]);

  // Buscar patrocinadores
  useEffect(() => {
    const fetchSponsors = async () => {
      try {
        setLoading(true);
        const data = await sponsorService.getSponsors();
        setSponsors(data);
        setError(null);
      } catch (err) {
        console.error('Erro ao buscar patrocinadores:', err);
        setError('Não foi possível carregar os patrocinadores');
      } finally {
        setLoading(false);
      }
    };

    fetchSponsors();
  }, []);

  // Resetar formulário
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      website: '',
      description: '',
      category: 'sponsor',
      logo: null,
      is_active: true
    });
    setPreviewLogo(null);
    setEditingSponsor(null);
  };

  // Abrir formulário para edição
  const handleEdit = (sponsor: Sponsor) => {
    setEditingSponsor(sponsor);
    setFormData({
      name: sponsor.name,
      email: sponsor.email,
      phone: sponsor.phone || '',
      website: sponsor.website || '',
      description: sponsor.description || '',
      category: sponsor.category || 'sponsor',
      logo: null,
      is_active: sponsor.is_active
    });
    setPreviewLogo(sponsor.logo_url || null);
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  // Abrir formulário para novo patrocinador
  const handleNew = () => {
    resetForm();
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  // Cancelar edição/criação
  const handleCancel = () => {
    setShowForm(false);
    resetForm();
  };

  // Atualizar campos do formulário
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Lidar com upload de logo
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData(prev => ({ ...prev, logo: file }));
      
      // Criar preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Enviar formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Validação dos campos obrigatórios
      const nameTrimmed = formData.name.trim();
      if (!nameTrimmed) {
        setError('Nome é obrigatório');
        return;
      }
      
      // Validar tamanho do nome
      if (nameTrimmed.length > 200) {
        setError('Nome muito longo (máximo 200 caracteres)');
        return;
      }
      
      const emailTrimmed = formData.email.trim();
      if (!emailTrimmed) {
        setError('Email é obrigatório');
        return;
      }
      
      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailTrimmed)) {
        setError('Formato de email inválido');
        return;
      }
      
      // Validar tamanho do email
      if (emailTrimmed.length > 120) {
        setError('Email muito longo (máximo 120 caracteres)');
        return;
      }
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', nameTrimmed);
      formDataToSend.append('email', emailTrimmed);
      // Validar formato de telefone se estiver preenchido
      if (formData.phone.trim()) {
        // Remover caracteres não numéricos
        const phoneClean = formData.phone.trim().replace(/\D/g, '');
        if (phoneClean.length < 8) {
          setError('Número de telefone inválido');
          return;
        }
        formDataToSend.append('phone', phoneClean);
      } else {
        formDataToSend.append('phone', '');
      }
      // Validar formato de website se estiver preenchido
      if (formData.website.trim()) {
        try {
          new URL(formData.website.trim());
          formDataToSend.append('website', formData.website.trim());
        } catch (e) {
          // Se não for uma URL válida, adicionar http:// e tentar novamente
          try {
            new URL('http://' + formData.website.trim());
            formDataToSend.append('website', 'http://' + formData.website.trim());
          } catch (e) {
            setError('Formato de website inválido');
            return;
          }
        }
      } else {
        formDataToSend.append('website', '');
      }
      // Validar tamanho da descrição
      const descriptionTrimmed = formData.description.trim();
      if (descriptionTrimmed.length > 1000) {
        setError('Descrição muito longa (máximo 1000 caracteres)');
        return;
      }
      formDataToSend.append('description', descriptionTrimmed);
      // Garantir que a categoria seja válida (official ou sponsor)
      if (formData.category !== 'official' && formData.category !== 'sponsor') {
        setError('Categoria inválida. Deve ser "official" ou "sponsor"');
        return;
      }
      formDataToSend.append('category', formData.category);
      formDataToSend.append('is_active', formData.is_active.toString());
      
      // Validar tamanho e tipo do arquivo de logo
      if (formData.logo) {
        // Verificar o tamanho do arquivo (máximo 5MB)
        if (formData.logo.size > 5 * 1024 * 1024) {
          setError('Arquivo de logo muito grande (máximo 5MB)');
          return;
        }
        
        // Verificar o tipo do arquivo
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml'];
        if (!allowedTypes.includes(formData.logo.type)) {
          setError('Tipo de arquivo não suportado. Use JPG, PNG, GIF ou SVG.');
          return;
        }
        
        formDataToSend.append('logo', formData.logo);
      }
      
      let updatedSponsor: Sponsor;
      
      if (editingSponsor) {
        // Atualizar patrocinador existente
        updatedSponsor = await sponsorService.updateSponsor(editingSponsor.id, formDataToSend);
        
        // Atualizar lista de patrocinadores
        setSponsors(prev => 
          prev.map(s => s.id === updatedSponsor.id ? updatedSponsor : s)
        );
        toast.success('Patrocinador atualizado com sucesso!');
      } else {
        // Criar novo patrocinador
        updatedSponsor = await sponsorService.createSponsor(formDataToSend);
        
        // Adicionar à lista de patrocinadores
        setSponsors(prev => [...prev, updatedSponsor]);
        toast.success('Patrocinador criado com sucesso!');
      }
      
      // Resetar formulário e fechar
      setShowForm(false);
      resetForm();
      
    } catch (err: any) {
      console.error('Erro ao salvar patrocinador:', err);
      
      // Verificar se é um erro de validação do backend
      if (err.response) {
        switch (err.response.status) {
          case 422: // Unprocessable Entity - erro de validação
            const validationError = err.response.data?.error || 'Erro de validação nos dados enviados';
            setError(validationError);
            toast.error(validationError);
            break;
          case 400: // Bad Request - dados inválidos
            const badRequestError = err.response.data?.error || 'Dados inválidos';
            setError(badRequestError);
            toast.error(badRequestError);
            break;
          case 409: // Conflict - email já cadastrado
            setError('Email já cadastrado para outro patrocinador');
            toast.error('Email já cadastrado para outro patrocinador');
            break;
          default:
            setError(`Erro ao salvar patrocinador: ${err.response.status}`);
            toast.error('Não foi possível salvar o patrocinador');
        }
      } else {
        setError('Não foi possível salvar o patrocinador. Verifique sua conexão.');
        toast.error('Não foi possível salvar o patrocinador');
      }
    } finally {
      setLoading(false);
    }
  };

  // Excluir patrocinador
  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir este patrocinador?')) {
      return;
    }
    
    try {
      setLoading(true);
      await sponsorService.deleteSponsor(id);
      
      // Remover da lista
      setSponsors(prev => prev.filter(s => s.id !== id));
      
    } catch (err) {
      console.error('Erro ao excluir patrocinador:', err);
      setError('Não foi possível excluir o patrocinador');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Gerenciamento de Patrocinadores</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {/* Formulário de criação/edição */}
      {showForm && (
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            {editingSponsor ? 'Editar Patrocinador' : 'Novo Patrocinador'}
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://exemplo.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="official">Patrocinador Oficial</option>
                    <option value="sponsor">Patrocinador Regular</option>
                  </select>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
                    Ativo
                  </label>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Logo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {previewLogo && (
                    <div className="mt-2">
                      <img 
                        src={previewLogo} 
                        alt="Preview" 
                        className="h-32 w-32 object-contain border rounded-md"
                      />
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Botão para adicionar novo patrocinador */}
      {!showForm && (
        <button
          onClick={handleNew}
          className="mb-6 flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <FaPlus className="mr-2" />
          Novo Patrocinador
        </button>
      )}
      
      {/* Lista de patrocinadores */}
      {loading && !showForm ? (
        <div className="text-center py-8">Carregando...</div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Logo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Website
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sponsors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    Nenhum patrocinador encontrado
                  </td>
                </tr>
              ) : (
                sponsors.map((sponsor) => (
                  <tr key={sponsor.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.logo_url ? (
                        <img 
                          src={sponsor.logo_url} 
                          alt={sponsor.name} 
                          className="h-10 w-10 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `data:image/svg+xml;base64,${btoa(`<svg width="40" height="40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" fill="#e5e7eb"/><text x="20" y="26" text-anchor="middle" font-family="Arial" font-size="16" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`;
                          }}
                        />
                      ) : (
                        <div className="h-10 w-10 bg-gray-200 flex items-center justify-center rounded-md">
                          {sponsor.name.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.website ? (
                        <a 
                          href={sponsor.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {sponsor.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                        </a>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.category === 'official' ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          Oficial
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Regular
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sponsor.is_active ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          <FaCheck className="mr-1" /> Ativo
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          <FaTimes className="mr-1" /> Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(sponsor)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(sponsor.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SponsorManagement;