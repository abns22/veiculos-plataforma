import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { 
  ArrowLeft, Save, MapPin, Ruler, DollarSign, FileText, 
  Zap, Droplets, Home, AlertCircle, CheckCircle 
} from 'lucide-react';
import { landService } from '../services/api';
import { ImageUpload } from '../components/ImageUpload';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const EditLand: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user, userType } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imagesToRemove, setImagesToRemove] = useState<string[]>([]);

  // Buscar dados do terreno
  const { data: landData, isLoading } = useQuery(
    ['land', id],
    () => landService.getLand(parseInt(id!)),
    {
      enabled: !!id,
      onSuccess: (data) => {
        console.log('=== DEBUG: useQuery onSuccess chamado (LAND) ===');
        console.log('Data received:', data);
        console.log('Current step:', currentStep);
        if (data) {
          setFormData({
            title: data.title || '',
            description: data.description || '',
            total_area_sqm: data.total_area_sqm?.toString() || '',
            front_m: data.front_m?.toString() || '',
            back_m: data.back_m?.toString() || '',
            zoning: data.zoning || '',
            soil_type: data.soil_type || '',
            distances_notes: data.distances_notes || '',
            iptu_estimated: data.iptu_estimated?.toString() || '',
            has_water: data.has_water || false,
            has_electricity: data.has_electricity || false,
            has_sewage: data.has_sewage || false,
            has_paving: data.has_paving || false,
            has_sanitation: data.has_sanitation || false,
            price_total: data.price_total?.toString() || '',
            price_per_sqm: data.price_per_sqm?.toString() || '',
            status: data.status || 'for_sale',
            documents_description: data.documents?.join('\n') || '',
            financing_available: data.financing_available || false,
            financing_details: data.financing_details || ''
          });
          
          // Carregar imagens existentes
          if (data.images && data.images.length > 0) {
            setExistingImages(data.images);
          }
        }
      }
    }
  );

  // Form data
  const [formData, setFormData] = useState({
    // Obrigatórios
    title: '',
    description: '',
    
    // Opcionais - Medidas
    total_area_sqm: '',
    front_m: '',
    back_m: '',
    
    // Opcionais - Características
    zoning: '',
    soil_type: '',
    distances_notes: '',
    iptu_estimated: '',
    
    // Opcionais - Infraestrutura
    has_water: false,
    has_electricity: false,
    has_sewage: false,
    has_paving: false,
    has_sanitation: false,
    
    // Opcionais - Preço e Status
    price_total: '',
    price_per_sqm: '',
    status: 'for_sale' as 'for_sale' | 'exchange' | 'reserved',
    
    // Opcionais - Documentos (apenas texto)
    documents_description: '',
    
    // Opcionais - Financiamento
    financing_available: false,
    financing_details: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    console.log('=== DEBUG: handleInputChange chamado (LAND) ===');
    console.log('Field name:', name);
    console.log('Field value:', value);
    console.log('Field type:', type);
    console.log('Current step:', currentStep);
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleRemoveExistingImage = (imageUrl: string) => {
    setImagesToRemove(prev => [...prev, imageUrl]);
    setExistingImages(prev => prev.filter(img => img !== imageUrl));
  };

  const handleRestoreImage = (imageUrl: string) => {
    setImagesToRemove(prev => prev.filter(img => img !== imageUrl));
    setExistingImages(prev => [...prev, imageUrl]);
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateLandMutation = useMutation(
    (data: FormData) => landService.updateLand(parseInt(id!), data),
    {
      onSuccess: () => {
        console.log('=== DEBUG: updateLandMutation onSuccess chamado ===');
        console.log('Current step:', currentStep);
        toast.success('Terreno atualizado com sucesso!');
        navigate('/dashboard');
      },
      onError: (error: any) => {
        console.log('=== DEBUG: updateLandMutation onError chamado ===');
        console.log('Error:', error);
        toast.error(error.response?.data?.error || 'Erro ao atualizar terreno');
      }
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== DEBUG: handleSubmit chamado (LAND) ===');
    console.log('Event type:', e.type);
    console.log('Current step:', currentStep);
    console.log('Form data:', formData);
    
    // Verificar se o submit foi causado por um clique no botão
    // O e.target é sempre o formulário, então vamos verificar se há um botão submit ativo
    const form = e.target as HTMLFormElement;
    const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    const isButtonClick = submitButton && !submitButton.disabled;
    
    console.log('Is button click:', isButtonClick);
    console.log('Target element:', form);
    console.log('Submit button found:', !!submitButton);
    console.log('Submit button disabled:', submitButton?.disabled);
    
    // Se não foi um clique no botão, prevenir o submit
    if (!isButtonClick) {
      console.log('=== PREVENINDO SUBMIT AUTOMÁTICO (LAND) ===');
      return;
    }
    
    if (!user || userType !== 'company') {
      toast.error('Acesso negado');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      
      // Dados obrigatórios
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      
      // Dados opcionais - apenas se preenchidos
      if (formData.total_area_sqm && formData.total_area_sqm.trim()) {
        submitData.append('total_area_sqm', formData.total_area_sqm);
      }
      if (formData.front_m && formData.front_m.trim()) {
        submitData.append('front_m', formData.front_m);
      }
      if (formData.back_m && formData.back_m.trim()) {
        submitData.append('back_m', formData.back_m);
      }
      if (formData.zoning && formData.zoning.trim()) {
        submitData.append('zoning', formData.zoning);
      }
      if (formData.soil_type && formData.soil_type.trim()) {
        submitData.append('soil_type', formData.soil_type);
      }
      if (formData.distances_notes && formData.distances_notes.trim()) {
        submitData.append('distances_notes', formData.distances_notes);
      }
      if (formData.iptu_estimated && formData.iptu_estimated.trim()) {
        submitData.append('iptu_estimated', formData.iptu_estimated);
      }
      
      // Infraestrutura
      submitData.append('has_water', String(formData.has_water ? 1 : 0));
      submitData.append('has_electricity', String(formData.has_electricity ? 1 : 0));
      submitData.append('has_sewage', String(formData.has_sewage ? 1 : 0));
      submitData.append('has_paving', String(formData.has_paving ? 1 : 0));
      submitData.append('has_sanitation', String(formData.has_sanitation ? 1 : 0));
      
      // Preço e status
      if (formData.price_total && formData.price_total.trim()) {
        submitData.append('price_total', formData.price_total);
      }
      if (formData.price_per_sqm && formData.price_per_sqm.trim()) {
        submitData.append('price_per_sqm', formData.price_per_sqm);
      }
      submitData.append('status', formData.status);
      
      // Documentos
      if (formData.documents_description) {
        submitData.append('documents_description', formData.documents_description);
      }
      
      // Financiamento
      submitData.append('financing_available', String(formData.financing_available ? 1 : 0));
      if (formData.financing_details && formData.financing_details.trim()) {
        submitData.append('financing_details', formData.financing_details);
      }
      
      // Imagens novas
      images.forEach((image, index) => {
        submitData.append('images', image);
      });

      // Imagens a serem removidas
      imagesToRemove.forEach((imageUrl, index) => {
        submitData.append('images_to_remove', imageUrl);
      });

      await updateLandMutation.mutateAsync(submitData);
    } catch (error) {
      console.error('Erro ao atualizar terreno:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados do terreno...</p>
        </div>
      </div>
    );
  }

  if (!landData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Terreno não encontrado</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Editar Terreno</h1>
              <p className="text-gray-600">Atualize as informações do seu terreno</p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= step 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step}
                </div>
                {step < 4 && (
                  <div className={`w-16 h-1 mx-2 ${
                    currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Informações Básicas</span>
            <span>Medidas</span>
            <span>Características</span>
            <span>Preço</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Step 1: Informações Básicas */}
          {currentStep === 1 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Informações Básicas
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título do Anúncio *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Terreno Residencial 500m²"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Descreva o terreno, localização, características especiais..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Documentos Disponíveis
                  </label>
                  <textarea
                    name="documents_description"
                    value={formData.documents_description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Descreva os documentos disponíveis (ex: Matrícula, IPTU, Certidão de Uso do Solo...)"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Descreva quais documentos você possui para este terreno
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Medidas */}
          {currentStep === 2 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Ruler className="h-5 w-5 mr-2" />
                Medidas e Dimensões
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Área Total (m²)
                  </label>
                  <input
                    type="number"
                    name="total_area_sqm"
                    value={formData.total_area_sqm}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="500"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frente (m)
                  </label>
                  <input
                    type="number"
                    name="front_m"
                    value={formData.front_m}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="15"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fundos (m)
                  </label>
                  <input
                    type="number"
                    name="back_m"
                    value={formData.back_m}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="30"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Características */}
          {currentStep === 3 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Características e Infraestrutura
              </h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Zoneamento
                    </label>
                    <select
                      name="zoning"
                      value={formData.zoning}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      <option value="residencial">Residencial</option>
                      <option value="comercial">Comercial</option>
                      <option value="rural">Rural</option>
                      <option value="industrial">Industrial</option>
                      <option value="misto">Misto</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Solo
                    </label>
                    <input
                      type="text"
                      name="soil_type"
                      value={formData.soil_type}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Argiloso, Arenoso..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Observações sobre Distâncias
                  </label>
                  <textarea
                    name="distances_notes"
                    value={formData.distances_notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: 500m do centro, 200m da escola..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    IPTU Estimado (R$)
                  </label>
                  <input
                    type="number"
                    name="iptu_estimated"
                    value={formData.iptu_estimated}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="1500"
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Infraestrutura */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Infraestrutura Disponível
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { key: 'has_water', label: 'Água', icon: Droplets },
                      { key: 'has_electricity', label: 'Energia Elétrica', icon: Zap },
                      { key: 'has_sewage', label: 'Esgoto', icon: Home },
                      { key: 'has_paving', label: 'Pavimentação', icon: CheckCircle },
                      { key: 'has_sanitation', label: 'Saneamento', icon: AlertCircle }
                    ].map(({ key, label, icon: Icon }) => (
                      <label key={key} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name={key}
                          checked={formData[key as keyof typeof formData] as boolean}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <Icon className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Preço e Status */}
          {currentStep === 4 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Preço e Status
              </h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preço Total (R$)
                    </label>
                    <input
                      type="number"
                      name="price_total"
                      value={formData.price_total}
                      onChange={handleInputChange}
                      onKeyDown={(e) => {
                        console.log('=== DEBUG: onKeyDown no preço total (LAND) ===');
                        console.log('Key pressed:', e.key);
                        console.log('Current step:', currentStep);
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          console.log('Prevenindo submit prematuro - apenas Enter no último step (LAND)');
                          // Não fazer nada - apenas prevenir o comportamento padrão
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="150000"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preço por m² (R$)
                    </label>
                    <input
                      type="number"
                      name="price_per_sqm"
                      value={formData.price_per_sqm}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="300"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status do Anúncio
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="for_sale">À Venda</option>
                    <option value="exchange">Permuta</option>
                    <option value="reserved">Reservado</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="financing_available"
                      checked={formData.financing_available}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Financiamento Disponível
                    </span>
                  </label>
                </div>

                {formData.financing_available && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Detalhes do Financiamento
                    </label>
                    <textarea
                      name="financing_details"
                      value={formData.financing_details}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ex: Financiamento via Caixa Econômica Federal, entrada de 20%..."
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Imagens do Terreno
                  </label>
                  
                  {/* Imagens Existentes */}
                  {existingImages.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Imagens Atuais</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {existingImages.map((imageUrl, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={`http://localhost:5000/uploads/${imageUrl}`}
                              alt={`Imagem ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveExistingImage(imageUrl)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Remover imagem"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Imagens Removidas */}
                  {imagesToRemove.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Imagens Removidas</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {imagesToRemove.map((imageUrl, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={`http://localhost:5000/uploads/${imageUrl}`}
                              alt={`Imagem removida ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border border-gray-200 opacity-50"
                            />
                            <button
                              type="button"
                              onClick={() => handleRestoreImage(imageUrl)}
                              className="absolute top-1 right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-green-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Restaurar imagem"
                            >
                              ↶
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload de Novas Imagens */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Adicionar Novas Imagens</h4>
                    <ImageUpload
                      images={images}
                      onImagesChange={setImages}
                      maxImages={10 - existingImages.length + imagesToRemove.length}
                      accept="image/*"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Adicione até {10 - existingImages.length + imagesToRemove.length} novas imagens
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                >
                  Próximo
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  onClick={(e) => {
                    console.log('=== DEBUG: Botão Salvar clicado (LAND) ===');
                    console.log('Event type:', e.type);
                    console.log('Current step:', currentStep);
                    console.log('Is submitting:', isSubmitting);
                  }}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
