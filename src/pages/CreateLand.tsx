import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import { 
  ArrowLeft, Save, MapPin, Ruler, DollarSign, FileText, 
  Zap, Droplets, Home, AlertCircle, CheckCircle 
} from 'lucide-react';
import { landService } from '../services/api';
import { ImageUpload } from '../components/ImageUpload';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const CreateLand: React.FC = () => {
  const navigate = useNavigate();
  const { user, userType } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState<File[]>([]);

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

  const createLandMutation = useMutation(landService.createLand, {
    onSuccess: (land) => {
      toast.success('Terreno cadastrado com sucesso!');
      navigate(`/lands/${land.id}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao cadastrar terreno';
      toast.error(message);
    }
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.title.trim()) {
          toast.error('Título é obrigatório');
          return false;
        }
        if (!formData.description.trim()) {
          toast.error('Descrição é obrigatória');
          return false;
        }
        if (images.length === 0) {
          toast.error('Pelo menos uma imagem é obrigatória');
          return false;
        }
        return true;
      
      case 2:
        // Medidas são opcionais, sempre válido
        return true;
      
      case 3:
        // Características são opcionais, sempre válido
        return true;
      
      case 4:
        // Preço e status são opcionais, sempre válido
        return true;
      
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) return;
    
    if (!user || userType !== 'company') {
      toast.error('Você precisa estar logado como empresa para cadastrar terrenos');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      
      // Dados obrigatórios
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('company_id', (user as any).id.toString());
      
      // Dados opcionais
      if (formData.total_area_sqm) submitData.append('total_area_sqm', formData.total_area_sqm);
      if (formData.front_m) submitData.append('front_m', formData.front_m);
      if (formData.back_m) submitData.append('back_m', formData.back_m);
      if (formData.zoning) submitData.append('zoning', formData.zoning);
      if (formData.soil_type) submitData.append('soil_type', formData.soil_type);
      if (formData.distances_notes) submitData.append('distances_notes', formData.distances_notes);
      if (formData.iptu_estimated) submitData.append('iptu_estimated', formData.iptu_estimated);
      
      // Infraestrutura
      submitData.append('has_water', formData.has_water.toString());
      submitData.append('has_electricity', formData.has_electricity.toString());
      submitData.append('has_sewage', formData.has_sewage.toString());
      submitData.append('has_paving', formData.has_paving.toString());
      submitData.append('has_sanitation', formData.has_sanitation.toString());
      
      // Preço e status
      if (formData.price_total) submitData.append('price_total', formData.price_total);
      if (formData.price_per_sqm) submitData.append('price_per_sqm', formData.price_per_sqm);
      submitData.append('status', formData.status);
      
      // Financiamento
      submitData.append('financing_available', formData.financing_available.toString());
      if (formData.financing_details) submitData.append('financing_details', formData.financing_details);
      
      // Documentos (descrição)
      if (formData.documents_description) submitData.append('documents_description', formData.documents_description);
      
      // Imagens
      images.forEach((image, index) => {
        submitData.append('images', image);
      });

      await createLandMutation.mutateAsync(submitData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { id: 1, name: 'Informações Básicas', icon: FileText },
    { id: 2, name: 'Medidas', icon: Ruler },
    { id: 3, name: 'Características', icon: Home },
    { id: 4, name: 'Preço e Status', icon: DollarSign }
  ];

  if (!user || userType !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acesso Restrito</h2>
            <p className="text-gray-600 mb-4">
              Você precisa estar logado como empresa para cadastrar terrenos.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Fazer Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar ao Dashboard
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Cadastrar Novo Terreno
          </h1>
          <p className="text-gray-600">
            Preencha as informações do terreno. Campos obrigatórios estão marcados com *.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <nav className="flex items-center justify-center">
            <ol className="flex items-center space-x-8">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;
                
                return (
                  <li key={step.id} className="flex items-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                      isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : isActive
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'border-gray-300 text-gray-500'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="ml-3">
                      <p className={`text-sm font-medium ${
                        isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {step.name}
                      </p>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`ml-8 w-8 h-0.5 ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8">
          {/* Step 1: Informações Básicas */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Informações Básicas
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título do Terreno *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ex: Terreno residencial em localização privilegiada"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição Detalhada *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Descreva o terreno, localização, características, etc..."
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagens do Terreno *
                </label>
                <ImageUpload
                  images={images}
                  onImagesChange={setImages}
                  maxImages={10}
                  maxSize={5}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Documentos Disponíveis (Opcional)
                </label>
                <textarea
                  value={formData.documents_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, documents_description: e.target.value }))}
                  placeholder="Descreva quais documentos estão disponíveis (ex: Matrícula, IPTU, Certidão de Regularidade, etc.)"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Descreva os documentos disponíveis para este terreno.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Medidas */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Medidas e Dimensões
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Área Total (m²)
                  </label>
                  <input
                    type="number"
                    value={formData.total_area_sqm}
                    onChange={(e) => handleInputChange('total_area_sqm', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: 500"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frente (m)
                  </label>
                  <input
                    type="number"
                    value={formData.front_m}
                    onChange={(e) => handleInputChange('front_m', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: 15"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fundos (m)
                  </label>
                  <input
                    type="number"
                    value={formData.back_m}
                    onChange={(e) => handleInputChange('back_m', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: 30"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zoneamento
                  </label>
                  <select
                    value={formData.zoning}
                    onChange={(e) => handleInputChange('zoning', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione o zoneamento</option>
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
                    value={formData.soil_type}
                    onChange={(e) => handleInputChange('soil_type', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: Argiloso, Arenoso, etc."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distâncias e Marcos
                </label>
                <textarea
                  value={formData.distances_notes}
                  onChange={(e) => handleInputChange('distances_notes', e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      nextStep();
                    }
                  }}
                  placeholder="Ex: 2km do centro, 500m da escola, próximo ao shopping..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Step 3: Características */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Infraestrutura e Características
              </h2>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Infraestrutura Disponível</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { key: 'has_water', label: 'Água', icon: Droplets },
                    { key: 'has_electricity', label: 'Energia Elétrica', icon: Zap },
                    { key: 'has_sewage', label: 'Esgoto', icon: Home },
                    { key: 'has_paving', label: 'Pavimentação', icon: MapPin },
                    { key: 'has_sanitation', label: 'Saneamento', icon: Home }
                  ].map(({ key, label, icon: Icon }) => (
                    <label key={key} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData[key as keyof typeof formData] as boolean}
                        onChange={(e) => handleInputChange(key, e.target.checked)}
                        className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <Icon className="h-5 w-5 text-gray-600 mr-2" />
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  IPTU Estimado (R$)
                </label>
                <input
                  type="number"
                  value={formData.iptu_estimated}
                  onChange={(e) => handleInputChange('iptu_estimated', e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      nextStep();
                    }
                  }}
                  placeholder="Ex: 1500"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Financiamento Disponível
                </label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.financing_available}
                    onChange={(e) => handleInputChange('financing_available', e.target.checked)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">
                    Este terreno possui opções de financiamento
                  </span>
                </div>
              </div>

              {formData.financing_available && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Detalhes do Financiamento
                  </label>
                  <textarea
                    value={formData.financing_details}
                    onChange={(e) => handleInputChange('financing_details', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: Financiamento via Caixa Econômica Federal, entrada de 20%, prazo de 20 anos..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 4: Preço e Status */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Preço e Status
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço Total (R$)
                  </label>
                  <input
                    type="number"
                    value={formData.price_total}
                    onChange={(e) => handleInputChange('price_total', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        // Na seção 4, Enter submete o formulário
                        handleSubmit(e as any);
                      }
                    }}
                    placeholder="Ex: 250000"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço por m² (R$)
                  </label>
                  <input
                    type="number"
                    value={formData.price_per_sqm}
                    onChange={(e) => handleInputChange('price_per_sqm', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        // Na seção 4, Enter submete o formulário
                        handleSubmit(e as any);
                      }
                    }}
                    placeholder="Ex: 500"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status do Terreno
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="for_sale">À Venda</option>
                  <option value="exchange">Permuta</option>
                  <option value="reserved">Reservado</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Resumo do cadastro:</p>
                    <ul className="space-y-1">
                      <li>• Campos obrigatórios: título, descrição e pelo menos 1 imagem</li>
                      <li>• Terrenos mais completos aparecem primeiro na busca</li>
                      <li>• Você pode editar as informações depois do cadastro</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-8 border-t border-gray-200">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                prevStep();
              }}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Anterior
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  nextStep();
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Próximo
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? 'Cadastrando...' : 'Cadastrar Terreno'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
