import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useMutation, useQueryClient } from 'react-query';
import { User, Building2, Save, Edit3, Upload, Camera, X } from 'lucide-react';
import { companyService } from '../services/api';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const Profile: React.FC = () => {
  const { user, userType } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: (user as any)?.phone || '',
    logo_url: (user as any)?.logo_url || '',
    // Campos específicos da empresa
    cnpj: (user as any)?.cnpj || '',
    address: (user as any)?.address || '',
    city: (user as any)?.city || '',
    state: (user as any)?.state || '',
    zip_code: (user as any)?.zip_code || '',
    description: (user as any)?.description || '',
    website: (user as any)?.website || '',
    whatsapp: (user as any)?.whatsapp || '',
    instagram: (user as any)?.instagram || '',
    facebook: (user as any)?.facebook || '',
  });

  const updateProfileMutation = useMutation(
    (data: any) => companyService.updateCompanyProfile(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['company-dashboard']);
        toast.success('Perfil atualizado com sucesso!');
        setIsEditing(false);
      },
      onError: () => {
        toast.error('Erro ao atualizar perfil');
      }
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor, selecione apenas arquivos de imagem');
        return;
      }

      // Validar tamanho (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('A imagem deve ter no máximo 5MB');
        return;
      }

      setLogoFile(file);
      
      // Criar preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadLogo = async () => {
    if (!logoFile) return;

    setIsUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);
      
      const response = await fetch(`${API_BASE_URL}/upload/logo`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          logo_url: data.logo_url
        }));
        toast.success('Logo atualizada com sucesso!');
        setLogoFile(null);
        setLogoPreview(null);
      } else {
        throw new Error('Erro ao fazer upload');
      }
    } catch (error) {
      toast.error('Erro ao fazer upload da logo');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setFormData(prev => ({
      ...prev,
      logo_url: ''
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: (user as any)?.phone || '',
      logo_url: (user as any)?.logo_url || '',
      cnpj: (user as any)?.cnpj || '',
      address: (user as any)?.address || '',
      city: (user as any)?.city || '',
      state: (user as any)?.state || '',
      zip_code: (user as any)?.zip_code || '',
      description: (user as any)?.description || '',
      website: (user as any)?.website || '',
      whatsapp: (user as any)?.whatsapp || '',
      instagram: (user as any)?.instagram || '',
      facebook: (user as any)?.facebook || '',
    });
    setLogoFile(null);
    setLogoPreview(null);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Meu Perfil
          </h1>
          <p className="text-gray-600 mt-2">
            Gerencie suas informações pessoais e da empresa.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Informações do Perfil */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-primary-100 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
                  {(user as any)?.logo_url ? (
                    <img
                      src={(user as any).logo_url}
                      alt={user?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    userType === 'company' ? (
                      <Building2 className="h-12 w-12 text-primary-600" />
                    ) : (
                      <User className="h-12 w-12 text-primary-600" />
                    )
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {user?.name}
                </h2>
                <p className="text-gray-600">
                  {userType === 'company' ? 'Empresa' : 'Usuário'}
                </p>
                {userType === 'company' && (user as any)?.is_verified && (
                  <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mt-2">
                    ✓ Verificada
                  </span>
                )}
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p className="text-gray-900">{user?.email}</p>
                </div>
                
                {(user as any)?.phone && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Telefone</p>
                    <p className="text-gray-900">{(user as any).phone}</p>
                  </div>
                )}

                {userType === 'company' && (user as any)?.cnpj && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">CNPJ</p>
                    <p className="text-gray-900">{(user as any).cnpj}</p>
                  </div>
                )}

                {userType === 'company' && (user as any)?.city && (user as any)?.state && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Localização</p>
                    <p className="text-gray-900">
                      {(user as any).city}, {(user as any).state}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Formulário de Edição */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">
                  {isEditing ? 'Editar Perfil' : 'Informações do Perfil'}
                </h3>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-secondary flex items-center"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Editar
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Upload de Logo/Foto */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-4">
                      {userType === 'company' ? 'Logo da Empresa' : 'Foto do Perfil'}
                    </h4>
                    
                    <div className="flex items-center space-x-6">
                      {/* Preview da Logo */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-300">
                          {logoPreview ? (
                            <img
                              src={logoPreview}
                              alt="Preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (user as any)?.logo_url ? (
                            <img
                              src={(user as any).logo_url}
                              alt="Logo atual"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            userType === 'company' ? (
                              <Building2 className="h-8 w-8 text-gray-400" />
                            ) : (
                              <User className="h-8 w-8 text-gray-400" />
                            )
                          )}
                        </div>
                      </div>

                      {/* Controles de Upload */}
                      <div className="flex-1">
                        <div className="space-y-3">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleLogoChange}
                            className="hidden"
                          />
                          
                          <div className="flex space-x-3">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="btn-secondary flex items-center"
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              {logoFile ? 'Alterar' : 'Escolher'}
                            </button>
                            
                            {(logoFile || (user as any)?.logo_url) && (
                              <button
                                type="button"
                                onClick={removeLogo}
                                className="btn-secondary text-red-600 hover:text-red-700 flex items-center"
                              >
                                <X className="h-4 w-4 mr-2" />
                                Remover
                              </button>
                            )}
                          </div>

                          {logoFile && (
                            <div className="flex space-x-3">
                              <button
                                type="button"
                                onClick={handleUploadLogo}
                                disabled={isUploadingLogo}
                                className="btn-primary flex items-center"
                              >
                                {isUploadingLogo ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                ) : (
                                  <Camera className="h-4 w-4 mr-2" />
                                )}
                                {isUploadingLogo ? 'Enviando...' : 'Enviar Logo'}
                              </button>
                            </div>
                          )}

                          <p className="text-xs text-gray-500">
                            Formatos aceitos: JPG, PNG, GIF. Tamanho máximo: 5MB
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Informações Básicas */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-4">
                      Informações Básicas
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nome {userType === 'company' ? 'da Empresa' : 'Completo'} *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="input"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Telefone
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="input"
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Informações da Empresa */}
                  {userType === 'company' && (
                    <>
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-4">
                          Informações da Empresa
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              CNPJ
                            </label>
                            <input
                              type="text"
                              name="cnpj"
                              value={formData.cnpj}
                              onChange={handleChange}
                              className="input"
                              placeholder="00.000.000/0000-00"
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
                              className="input"
                              placeholder="https://exemplo.com"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-4">
                          Endereço
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Endereço
                            </label>
                            <input
                              type="text"
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              className="input"
                              placeholder="Rua, número, bairro"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Cidade
                              </label>
                              <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                className="input"
                                placeholder="São Paulo"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Estado
                              </label>
                              <input
                                type="text"
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                className="input"
                                placeholder="SP"
                                maxLength={2}
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                CEP
                              </label>
                              <input
                                type="text"
                                name="zip_code"
                                value={formData.zip_code}
                                onChange={handleChange}
                                className="input"
                                placeholder="00000-000"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-4">
                          Contato e Redes Sociais
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              WhatsApp
                            </label>
                            <input
                              type="tel"
                              name="whatsapp"
                              value={formData.whatsapp}
                              onChange={handleChange}
                              className="input"
                              placeholder="(11) 99999-9999"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Instagram
                            </label>
                            <input
                              type="text"
                              name="instagram"
                              value={formData.instagram}
                              onChange={handleChange}
                              className="input"
                              placeholder="@usuario"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Facebook
                            </label>
                            <input
                              type="text"
                              name="facebook"
                              value={formData.facebook}
                              onChange={handleChange}
                              className="input"
                              placeholder="Nome da página"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Descrição da Empresa
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          className="input"
                          rows={4}
                          placeholder="Conte um pouco sobre sua empresa..."
                        />
                      </div>
                    </>
                  )}

                  {/* Botões */}
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="btn-secondary flex-1"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={updateProfileMutation.isLoading}
                      className="btn-primary flex-1 flex items-center justify-center"
                    >
                      {updateProfileMutation.isLoading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Salvar
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  {/* Informações Básicas */}
                  <div>
                    <h4 className="text-md font-medium text-gray-900 mb-4">
                      Informações Básicas
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Nome</p>
                        <p className="text-gray-900">{user?.name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Email</p>
                        <p className="text-gray-900">{user?.email}</p>
                      </div>
                      {(user as any)?.phone && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Telefone</p>
                          <p className="text-gray-900">{(user as any).phone}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Informações da Empresa */}
                  {userType === 'company' && (
                    <>
                      {(user as any)?.cnpj && (
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-4">
                            Informações da Empresa
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-600">CNPJ</p>
                              <p className="text-gray-900">{(user as any).cnpj}</p>
                            </div>
                            {(user as any)?.website && (
                              <div>
                                <p className="text-sm font-medium text-gray-600">Website</p>
                                <a
                                  href={(user as any).website}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary-600 hover:text-primary-700"
                                >
                                  {(user as any).website}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {(user as any)?.address && (
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-4">
                            Endereço
                          </h4>
                          <div className="space-y-2">
                            <p className="text-gray-900">{(user as any).address}</p>
                            {(user as any)?.city && (user as any)?.state && (
                              <p className="text-gray-900">
                                {(user as any).city}, {(user as any).state}
                              </p>
                            )}
                            {(user as any)?.zip_code && (
                              <p className="text-gray-900">CEP: {(user as any).zip_code}</p>
                            )}
                          </div>
                        </div>
                      )}

                      {(user as any)?.description && (
                        <div>
                          <h4 className="text-md font-medium text-gray-900 mb-4">
                            Descrição
                          </h4>
                          <p className="text-gray-700 whitespace-pre-line">
                            {(user as any).description}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
