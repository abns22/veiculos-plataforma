import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import { 
  ArrowLeft, Save, MapPin, Ruler, DollarSign, FileText, 
  Bed, Bath, Car, Building, Home, AlertCircle, CheckCircle,
  Waves, TreePine
} from 'lucide-react';
import { realEstateService } from '../services/api';
import { ImageUpload } from '../components/ImageUpload';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const CreateRealEstate: React.FC = () => {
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
    
    // Opcionais - Tipo e Medidas
    property_type: '',
    built_area_sqm: '',
    usable_area_sqm: '',
    
    // Opcionais - Quartos e Banheiros
    bedrooms: '',
    bathrooms: '',
    parking_spaces: '',
    floor_number: '',
    
    // Opcionais - Valores
    hoa_fee: '',
    iptu: '',
    
    // Opcionais - Características
    has_balcony: false,
    has_suite: false,
    has_elevator: false,
    has_pool: false,
    has_barbecue: false,
    floor_type: '',
    finish_level: '',
    
    // Opcionais - Localização
    address: '',
    proximity_notes: '',
    
    // Opcionais - Documentação
    has_habite_se: false,
    registry_info: '',
    visit_availability: '',
    documents_description: '',
    
    // Opcionais - Preço
    price_total: ''
  });

  const createRealEstateMutation = useMutation(realEstateService.createRealEstate, {
    onSuccess: (realEstate) => {
      toast.success('Imóvel cadastrado com sucesso!');
      navigate(`/real-estates/${realEstate.id}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao cadastrar imóvel';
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
        // Tipo e medidas são opcionais, sempre válido
        return true;
      
      case 3:
        // Características são opcionais, sempre válido
        return true;
      
      case 4:
        // Preço é opcional, sempre válido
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
      toast.error('Você precisa estar logado como empresa para cadastrar imóveis');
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
      if (formData.property_type) submitData.append('property_type', formData.property_type);
      if (formData.built_area_sqm) submitData.append('built_area_sqm', formData.built_area_sqm);
      if (formData.usable_area_sqm) submitData.append('usable_area_sqm', formData.usable_area_sqm);
      if (formData.bedrooms) submitData.append('bedrooms', formData.bedrooms);
      if (formData.bathrooms) submitData.append('bathrooms', formData.bathrooms);
      if (formData.parking_spaces) submitData.append('parking_spaces', formData.parking_spaces);
      if (formData.floor_number) submitData.append('floor_number', formData.floor_number);
      if (formData.hoa_fee) submitData.append('hoa_fee', formData.hoa_fee);
      if (formData.iptu) submitData.append('iptu', formData.iptu);
      if (formData.floor_type) submitData.append('floor_type', formData.floor_type);
      if (formData.finish_level) submitData.append('finish_level', formData.finish_level);
      if (formData.address) submitData.append('address', formData.address);
      if (formData.proximity_notes) submitData.append('proximity_notes', formData.proximity_notes);
      if (formData.registry_info) submitData.append('registry_info', formData.registry_info);
      if (formData.visit_availability) submitData.append('visit_availability', formData.visit_availability);
      if (formData.price_total) submitData.append('price_total', formData.price_total);
      
      // Características booleanas
      submitData.append('has_balcony', formData.has_balcony.toString());
      submitData.append('has_suite', formData.has_suite.toString());
      submitData.append('has_elevator', formData.has_elevator.toString());
      submitData.append('has_pool', formData.has_pool.toString());
      submitData.append('has_barbecue', formData.has_barbecue.toString());
      submitData.append('has_habite_se', formData.has_habite_se.toString());
      
      // Documentos (descrição)
      if (formData.documents_description) submitData.append('documents_description', formData.documents_description);
      
      // Imagens
      images.forEach((image, index) => {
        submitData.append('images', image);
      });

      await createRealEstateMutation.mutateAsync(submitData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { id: 1, name: 'Informações Básicas', icon: FileText },
    { id: 2, name: 'Tipo e Medidas', icon: Building },
    { id: 3, name: 'Características', icon: Home },
    { id: 4, name: 'Preço', icon: DollarSign }
  ];

  if (!user || userType !== 'company') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acesso Restrito</h2>
            <p className="text-gray-600 mb-4">
              Você precisa estar logado como empresa para cadastrar imóveis.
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
            Cadastrar Novo Imóvel
          </h1>
          <p className="text-gray-600">
            Preencha as informações do imóvel. Campos obrigatórios estão marcados com *.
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
                  Título do Imóvel *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ex: Apartamento 3 quartos próximo ao metrô"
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
                  placeholder="Descreva o imóvel, localização, características, etc..."
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagens do Imóvel *
                </label>
                <ImageUpload
                  images={images}
                  onImagesChange={setImages}
                  maxImages={15}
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
                  Descreva os documentos disponíveis para este imóvel.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Tipo e Medidas */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Tipo e Medidas
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo do Imóvel
                </label>
                <select
                  value={formData.property_type}
                  onChange={(e) => handleInputChange('property_type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione o tipo</option>
                  <option value="apartment">Apartamento</option>
                  <option value="house">Casa</option>
                  <option value="store">Loja</option>
                  <option value="warehouse">Galpão</option>
                  <option value="office">Escritório</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Área Construída (m²)
                  </label>
                  <input
                    type="number"
                    value={formData.built_area_sqm}
                    onChange={(e) => handleInputChange('built_area_sqm', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        nextStep();
                      }
                    }}
                    placeholder="Ex: 85"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Área Útil (m²)
                  </label>
                  <input
                    type="number"
                    value={formData.usable_area_sqm}
                    onChange={(e) => handleInputChange('usable_area_sqm', e.target.value)}
                    placeholder="Ex: 75"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quartos
                  </label>
                  <input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    placeholder="Ex: 3"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banheiros
                  </label>
                  <input
                    type="number"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    placeholder="Ex: 2"
                    min="0"
                    step="0.5"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vagas
                  </label>
                  <input
                    type="number"
                    value={formData.parking_spaces}
                    onChange={(e) => handleInputChange('parking_spaces', e.target.value)}
                    placeholder="Ex: 1"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Andar
                  </label>
                  <input
                    type="number"
                    value={formData.floor_number}
                    onChange={(e) => handleInputChange('floor_number', e.target.value)}
                    placeholder="Ex: 5"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Condomínio (R$)
                  </label>
                  <input
                    type="number"
                    value={formData.hoa_fee}
                    onChange={(e) => handleInputChange('hoa_fee', e.target.value)}
                    placeholder="Ex: 450"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    IPTU (R$)
                  </label>
                  <input
                    type="number"
                    value={formData.iptu}
                    onChange={(e) => handleInputChange('iptu', e.target.value)}
                    placeholder="Ex: 2000"
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Características */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Características e Comodidades
              </h2>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Comodidades</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { key: 'has_balcony', label: 'Varanda', icon: Home },
                    { key: 'has_suite', label: 'Suíte', icon: Bed },
                    { key: 'has_elevator', label: 'Elevador', icon: Building },
                    { key: 'has_pool', label: 'Piscina', icon: Waves },
                    { key: 'has_barbecue', label: 'Churrasqueira', icon: TreePine }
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Piso
                  </label>
                  <select
                    value={formData.floor_type}
                    onChange={(e) => handleInputChange('floor_type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione o tipo</option>
                    <option value="ceramica">Cerâmica</option>
                    <option value="porcelanato">Porcelanato</option>
                    <option value="madeira">Madeira</option>
                    <option value="laminado">Laminado</option>
                    <option value="granito">Granito</option>
                    <option value="marmore">Mármore</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nível de Acabamento
                  </label>
                  <select
                    value={formData.finish_level}
                    onChange={(e) => handleInputChange('finish_level', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione o nível</option>
                    <option value="basico">Básico</option>
                    <option value="intermediario">Intermediário</option>
                    <option value="alto">Alto Padrão</option>
                    <option value="luxo">Luxo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Endereço Completo
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Ex: Rua das Flores, 123, Bairro Centro, Cidade - UF"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proximidades e Pontos de Referência
                </label>
                <textarea
                  value={formData.proximity_notes}
                  onChange={(e) => handleInputChange('proximity_notes', e.target.value)}
                  placeholder="Ex: Próximo ao shopping, 500m do metrô, perto de escolas..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Possui Habite-se
                </label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.has_habite_se}
                    onChange={(e) => handleInputChange('has_habite_se', e.target.checked)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">
                    Este imóvel possui habite-se
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Informações do Registro
                </label>
                <textarea
                  value={formData.registry_info}
                  onChange={(e) => handleInputChange('registry_info', e.target.value)}
                  placeholder="Ex: Matrícula 12345, Livro 2, Folha 456..."
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Disponibilidade para Visitas
                </label>
                <input
                  type="text"
                  value={formData.visit_availability}
                  onChange={(e) => handleInputChange('visit_availability', e.target.value)}
                  placeholder="Ex: Segunda a sexta, 9h às 18h"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Step 4: Preço */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Preço
              </h2>
              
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
                  placeholder="Ex: 450000"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Resumo do cadastro:</p>
                    <ul className="space-y-1">
                      <li>• Campos obrigatórios: título, descrição e pelo menos 1 imagem</li>
                      <li>• Imóveis mais completos aparecem primeiro na busca</li>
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
                {isSubmitting ? 'Cadastrando...' : 'Cadastrar Imóvel'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
