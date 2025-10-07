import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Car, 
  MapPin, 
  Calendar, 
  Fuel, 
  Gauge, 
  Phone, 
  Heart, 
  ArrowLeft,
  Eye,
  MessageCircle,
  User,
  AlertCircle,
  Crown
} from 'lucide-react';
import { vehicleService, favoriteService } from '../services/api';
import ImageGallery from '../components/ImageGallery';
import { useAuth } from '../contexts/AuthContext';
import { useVIP } from '../contexts/VIPContext';
import ReportButton from '../components/ReportButton';
import { ContentType } from '../types';
import { AntiFraudWarning } from '../components/AntiFraudWarning';
import toast from 'react-hot-toast';

const testWhatsappNumber = '5511999999999';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
};

export const VehicleDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, userType } = useAuth();
  const { isVIP } = useVIP();
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const { data: vehicle, isLoading, error } = useQuery(
    ['vehicle', id],
    () => vehicleService.getVehicle(Number(id)),
    {
      enabled: !!id,
      select: (response) => response.data,
    }
  );

  const whatsappMutation = useMutation(
    () => vehicleService.contactWhatsapp(Number(id)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['vehicle', id]);
        toast.success('Contato via WhatsApp registrado!');
      },
      onError: () => {
        toast.error('Erro ao registrar contato');
      },
    }
  );

  const favoriteMutation = useMutation(
    () => {
      if (favoriteStatus?.is_favorite) {
        return favoriteService.removeFromFavorites({
          id: Number(id),
          content_type: 'vehicle'
        });
      } else {
        return favoriteService.addToFavorites({
          content_id: Number(id),
          content_type: 'vehicle'
        });
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['vehicle', id]);
        queryClient.invalidateQueries('favorites');
      },
      onError: () => {
        toast.error('Erro ao atualizar favoritos');
      },
    }
  );

  const { data: favoriteStatus } = useQuery(
    ['favorite-status', id],
    async () => {
      const isFavorited = await favoriteService.isFavorited(Number(id), 'vehicle');
      return { is_favorite: isFavorited };
    },
    {
      enabled: !!id && userType === 'user',
    }
  );

  const handleWhatsAppContact = () => {
    if (vehicle?.company?.whatsapp) {
      const message = `Olá! Tenho interesse no veículo: ${vehicle.title}`;
      const whatsappUrl = `https://wa.me/${vehicle.company.whatsapp}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
    setShowWhatsAppModal(false);
  };

  const formatMileage = (mileage: number) => {
    return new Intl.NumberFormat('pt-BR').format(mileage) + ' km';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Veículo não encontrado</h2>
            <p className="text-gray-600 mb-4">O veículo que você está procurando não existe ou foi removido.</p>
            <Link
              to="/vehicles"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Voltar para Veículos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link to="/" className="hover:text-blue-600">Início</Link></li>
            <li>/</li>
            <li><Link to="/vehicles" className="hover:text-blue-600">Veículos</Link></li>
            <li>/</li>
            <li className="text-gray-900">{vehicle.title}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2">
            {/* Informações Básicas */}
            <div className="bg-white rounded-lg shadow-md p-4 mb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{vehicle.title}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{vehicle.company?.city}, {vehicle.company?.state}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {formatPrice(vehicle.price)}
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2">
                {vehicle.is_featured && (
                  <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                    DESTAQUE
                  </span>
                )}
                {vehicle.completeness && user && user.id === vehicle.company_id && (
                  <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                    {vehicle.completeness}% COMPLETO
                  </span>
                )}
              </div>
            </div>

            {/* Galeria de Imagens */}
            <div className="mb-6">
              {vehicle.images && vehicle.images.length > 0 ? (
                <ImageGallery images={vehicle.images} />
              ) : (
                <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Car className="mx-auto h-12 w-12 mb-4" />
                    <p>Nenhuma imagem disponível</p>
                  </div>
                </div>
              )}
            </div>

            {/* Descrição */}
            {vehicle.description && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Descrição</h3>
                <p className="text-gray-700 leading-relaxed">{vehicle.description}</p>
              </div>
            )}

            {/* Características do Veículo */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Características do Veículo</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Ano</p>
                    <p className="font-semibold">{vehicle.year}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Fuel className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Combustível</p>
                    <p className="font-semibold">{vehicle.fuel_type}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Gauge className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Quilometragem</p>
                    <p className="font-semibold">{formatMileage(vehicle.mileage)}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Car className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Marca</p>
                    <p className="font-semibold">{vehicle.brand}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Car className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Modelo</p>
                    <p className="font-semibold">{vehicle.model}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Car className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Cor</p>
                    <p className="font-semibold">{vehicle.color}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              {/* Informações do Vendedor */}
              {vehicle.company && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">Anunciado por</h3>
                    <ReportButton contentId={Number(id)} contentType={ContentType.Vehicle} />
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {vehicle.company.logo_url ? (
                        <img
                          src={vehicle.company.logo_url}
                          alt={vehicle.company.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-lg font-semibold text-gray-900">{vehicle.company.name}</h4>
                        {isVIP && (
                          <div className="flex items-center space-x-1">
                            <Crown className="w-4 h-4 text-yellow-500" />
                            <span className="text-xs font-semibold text-yellow-600">VIP</span>
                          </div>
                        )}
                      </div>
                      <p className="text-gray-600 mb-2">{vehicle.company.description}</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{vehicle.company.address}, {vehicle.company.city} - {vehicle.company.state}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Botão WhatsApp */}
                  <div className="mt-6">
                    <a
                      href={`https://wa.me/${testWhatsappNumber}?text=${encodeURIComponent('Olá, tenho interesse no veículo: ' + (vehicle?.title || ''))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => whatsappMutation.mutate()}
                      className="w-full bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center"
                    >
                      <Phone className="h-5 w-5 mr-2" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                {user && user.id === vehicle.company_id && (
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>Visualizações</span>
                    </div>
                    <span className="font-semibold">{vehicle.views_count}</span>
                  </div>
                )}
                {user && user.id === vehicle.company_id && (
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span>Contatos WhatsApp</span>
                    </div>
                    <span className="font-semibold">{vehicle.whatsapp_contact_count}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Aviso Anti-Golpe - Footer */}
        <AntiFraudWarning />
      </div>
    </div>
  );
};