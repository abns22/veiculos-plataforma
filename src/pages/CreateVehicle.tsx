import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  Upload, 
  X, 
  Car, 
  Calendar, 
  Fuel, 
  Settings,
  Palette,
  DoorOpen,
  Gauge,
  DollarSign,
  FileText,
  Star
} from 'lucide-react';
import { vehicleService } from '../services/api';
import { VehicleTypeSelector } from '../components/VehicleTypeSelector';
import { VehicleSpecificFields } from '../components/VehicleSpecificFields';
import toast from 'react-hot-toast';

interface VehicleFormData {
  title: string;
  description: string;
  vehicle_type: string;
  brand: string;
  model: string;
  year: number | '';
  mileage: number | '';
  fuel_type: string;
  transmission: string;
  color: string;
  doors: number | '';
  price: number | '';
  is_featured: boolean;
  // Campos específicos por tipo
  [key: string]: any;
}

const FUEL_TYPES = [
  'Gasolina',
  'Álcool', 
  'Flex',
  'Diesel',
  'Elétrico',
  'Híbrido',
  'GNV'
];

const TRANSMISSION_TYPES = [
  'Manual',
  'Automático',
  'CVT',
  'Semi-automático'
];

const DOOR_OPTIONS = [
  { value: 2, label: '2 portas' },
  { value: 4, label: '4 portas' },
  { value: 5, label: '5 portas' }
];

const BRAND_OPTIONS = [
  'Volkswagen', 'Fiat', 'Chevrolet', 'Ford', 'Renault', 'Peugeot',
  'Honda', 'Toyota', 'Nissan', 'Hyundai', 'Kia', 'Mitsubishi',
  'BMW', 'Mercedes-Benz', 'Audi', 'Volvo', 'Land Rover', 'Jaguar',
  'Porsche', 'Ferrari', 'Lamborghini', 'Maserati', 'Bentley',
  'Outro'
];

export const CreateVehicle: React.FC = () => {
  const { user, userType } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<VehicleFormData>({
    title: '',
    description: '',
    vehicle_type: '',
    brand: '',
    model: '',
    year: '',
    mileage: '',
    fuel_type: '',
    transmission: '',
    color: '',
    doors: '',
    price: '',
    is_featured: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Verificar se é empresa
  if (userType !== 'company') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h2>
          <p className="text-gray-600">Esta página é apenas para empresas.</p>
          <button onClick={() => navigate('/')} className="btn-primary mt-4">
            Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = (field: keyof VehicleFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Limpar erro quando usuário começar a digitar
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length > 10) {
      toast.error('Máximo de 10 imagens permitidas');
      return;
    }

    // Validar tipos de arquivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      toast.error('Apenas arquivos JPG, PNG e WebP são permitidos');
      return;
    }

    // Validar tamanho (máximo 5MB por arquivo)
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error('Cada imagem deve ter no máximo 5MB');
      return;
    }

    setImages(files);
    
    // Criar previews
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Campos obrigatórios
    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    }
    if (!formData.brand) {
      newErrors.brand = 'Marca é obrigatória';
    }
    if (!formData.model.trim()) {
      newErrors.model = 'Modelo é obrigatório';
    }
    if (!formData.vehicle_type) {
      newErrors.vehicle_type = 'Tipo de veículo é obrigatório';
    }
    if (!formData.year) {
      newErrors.year = 'Ano é obrigatório';
    } else if (formData.year < 1990 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Ano deve estar entre 1990 e ' + (new Date().getFullYear() + 1);
    }
    if (!formData.price) {
      newErrors.price = 'Preço é obrigatório';
    } else if (formData.price <= 0) {
      newErrors.price = 'Preço deve ser maior que zero';
    }

    // Validações opcionais
    if (formData.mileage && formData.mileage < 0) {
      newErrors.mileage = 'Quilometragem não pode ser negativa';
    }
    if (formData.doors && (formData.doors < 2 || formData.doors > 5)) {
      newErrors.doors = 'Número de portas deve estar entre 2 e 5';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }

    setIsLoading(true);
    
    try {
      const submitData = new FormData();
      
      // Adicionar dados do formulário
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          submitData.append(key, value.toString());
        }
      });
      
      // Adicionar imagens
      images.forEach((image, index) => {
        submitData.append('images', image);
      });

      await vehicleService.createVehicle(submitData);
      
      toast.success('Veículo criado com sucesso!');
      navigate('/dashboard');
      
    } catch (error: any) {
      const message = error.response?.data?.error || 'Erro ao criar veículo';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            Criar Novo Veículo
          </h1>
          <p className="text-gray-600">
            Preencha os dados do veículo para criar um novo anúncio
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Informações Básicas */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Car className="h-5 w-5 mr-2 text-primary-600" />
              Informações Básicas
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Título */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título do Anúncio *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`input ${errors.title ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Ex: Honda Civic 2020 - Automático, único dono"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Marca */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marca *
                </label>
                <select
                  value={formData.brand}
                  onChange={(e) => handleInputChange('brand', e.target.value)}
                  className={`input ${errors.brand ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                >
                  <option value="">Selecione a marca</option>
                  {BRAND_OPTIONS.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
                {errors.brand && (
                  <p className="mt-1 text-sm text-red-600">{errors.brand}</p>
                )}
              </div>

              {/* Modelo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Modelo *
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => handleInputChange('model', e.target.value)}
                  className={`input ${errors.model ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Ex: Civic"
                />
                {errors.model && (
                  <p className="mt-1 text-sm text-red-600">{errors.model}</p>
                )}
              </div>

              {/* Ano */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ano *
                </label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleInputChange('year', e.target.value ? Number(e.target.value) : '')}
                  className={`input ${errors.year ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Ex: 2020"
                  min="1990"
                  max={new Date().getFullYear() + 1}
                />
                {errors.year && (
                  <p className="mt-1 text-sm text-red-600">{errors.year}</p>
                )}
              </div>

              {/* Tipo de Veículo */}
              <div className="md:col-span-2">
                <VehicleTypeSelector
                  selectedType={formData.vehicle_type}
                  onTypeChange={(type) => handleInputChange('vehicle_type', type)}
                />
                {errors.vehicle_type && (
                  <p className="mt-1 text-sm text-red-600">{errors.vehicle_type}</p>
                )}
              </div>

              {/* Preço */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value ? Number(e.target.value) : '')}
                    className={`input pl-10 ${errors.price ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Ex: 85000"
                    min="0"
                    step="0.01"
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                )}
              </div>
            </div>

            {/* Descrição */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={4}
                className="input"
                placeholder="Descreva o veículo, histórico, equipamentos, estado de conservação..."
              />
            </div>
          </div>

          {/* Campos Específicos por Tipo de Veículo */}
          {formData.vehicle_type && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center">
                <Settings className="h-5 w-5 mr-2 text-primary-600" />
                Detalhes Específicos
              </h2>
              
              <VehicleSpecificFields
                vehicleType={formData.vehicle_type}
                formData={formData}
                onFieldChange={handleInputChange}
              />
            </div>
          )}

          {/* Características Técnicas */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-primary-600" />
              Características Técnicas
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Combustível */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Combustível
                </label>
                <select
                  value={formData.fuel_type}
                  onChange={(e) => handleInputChange('fuel_type', e.target.value)}
                  className="input"
                >
                  <option value="">Selecione</option>
                  {FUEL_TYPES.map(fuel => (
                    <option key={fuel} value={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>

              {/* Transmissão */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transmissão
                </label>
                <select
                  value={formData.transmission}
                  onChange={(e) => handleInputChange('transmission', e.target.value)}
                  className="input"
                >
                  <option value="">Selecione</option>
                  {TRANSMISSION_TYPES.map(transmission => (
                    <option key={transmission} value={transmission}>{transmission}</option>
                  ))}
                </select>
              </div>

              {/* Cor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor
                </label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => handleInputChange('color', e.target.value)}
                  className="input"
                  placeholder="Ex: Prata"
                />
              </div>

              {/* Portas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Portas
                </label>
                <select
                  value={formData.doors}
                  onChange={(e) => handleInputChange('doors', e.target.value ? Number(e.target.value) : '')}
                  className={`input ${errors.doors ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                >
                  <option value="">Selecione</option>
                  {DOOR_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                {errors.doors && (
                  <p className="mt-1 text-sm text-red-600">{errors.doors}</p>
                )}
              </div>

              {/* Quilometragem */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quilometragem
                </label>
                <div className="relative">
                  <Gauge className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="number"
                    value={formData.mileage}
                    onChange={(e) => handleInputChange('mileage', e.target.value ? Number(e.target.value) : '')}
                    className={`input pl-10 ${errors.mileage ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Ex: 45000"
                    min="0"
                  />
                </div>
                {errors.mileage && (
                  <p className="mt-1 text-sm text-red-600">{errors.mileage}</p>
                )}
              </div>
            </div>
          </div>

          {/* Upload de Imagens */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Upload className="h-5 w-5 mr-2 text-primary-600" />
              Imagens do Veículo
            </h2>
            
            <div className="space-y-4">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Clique para fazer upload das imagens
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, WebP até 5MB cada (máximo 10 imagens)
                  </p>
                </label>
              </div>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                        Imagem {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Opções Adicionais */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Star className="h-5 w-5 mr-2 text-primary-600" />
              Opções Adicionais
            </h2>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_featured"
                checked={formData.is_featured}
                onChange={(e) => handleInputChange('is_featured', e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-900">
                Destacar este veículo (aparecerá em posição privilegiada)
              </label>
            </div>
          </div>

          {/* Botões */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                'Criar Veículo'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
