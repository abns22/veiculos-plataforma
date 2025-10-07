import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  MapPin, Ruler, Zap, Droplets, Home, DollarSign, Eye, MessageCircle, 
  FileText, Download, Share2, Heart, Phone, Mail, Calendar, AlertCircle, Crown
} from 'lucide-react';
import { landService, reviewService } from '../services/api';
import { Land, Review, ContentType } from '../types';
import ImageGallery from '../components/ImageGallery';
import { AntiFraudWarning } from '../components/AntiFraudWarning';
import ReportButton from '../components/ReportButton';
import { useAuth } from '../contexts/AuthContext';
import { useVIP } from '../contexts/VIPContext';
import { getPropertyImageUrl } from '../utils/imageUtils';

export const LandDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { isVIP } = useVIP();
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  // Buscar detalhes do terreno
  const { data: landData, isLoading, error } = useQuery(
    ['land', id],
    () => landService.getLand(Number(id)),
    {
      enabled: !!id,
    }
  );

  const land = landData;

  // Buscar avaliações da empresa (se houver)
  const { data: reviewsData } = useQuery(
    ['land-reviews', land?.company_id],
    () => land?.company_id ? reviewService.getCompanyReviews(land.company_id) : null,
    {
      enabled: !!land?.company_id,
    }
  );

  const handleWhatsAppContact = async () => {
    if (!land) return;
    
    try {
      await landService.incrementWhatsAppContact(land.id);
      
      const message = `Olá! Vi o terreno "${land.title}" no site e gostaria de mais informações.`;
      const whatsappUrl = `https://wa.me/55${land.company?.whatsapp?.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      
      window.open(whatsappUrl, '_blank');
      setShowWhatsAppModal(false);
    } catch (error) {
      console.error('Erro ao contatar via WhatsApp:', error);
    }
  };

  const formatPrice = (price?: number) => {
    if (!price) return 'Preço sob consulta';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const formatArea = (area?: number) => {
    if (!area) return 'Área não informada';
    return `${area.toLocaleString('pt-BR')} m²`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-96 bg-gray-300 rounded-lg mb-6"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              </div>
              <div>
                <div className="h-64 bg-gray-300 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !land) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Terreno não encontrado</h2>
            <p className="text-gray-600 mb-4">O terreno que você está procurando não existe ou foi removido.</p>
            <Link
              to="/lands"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Voltar para Terrenos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const reviews: Review[] = reviewsData?.reviews || [];
  const averageRating = reviewsData?.average_rating || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link to="/" className="hover:text-blue-600">Início</Link></li>
            <li>/</li>
            <li><Link to="/lands" className="hover:text-blue-600">Terrenos</Link></li>
            <li>/</li>
            <li className="text-gray-900">{land.title}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2">
            {/* Galeria de Imagens */}
            <div className="mb-6">
              {land.images && land.images.length > 0 ? (
                <ImageGallery
                  images={land.images.map((img: string) => getPropertyImageUrl(img))}
                />
              ) : (
                <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Home className="mx-auto h-12 w-12 mb-4" />
                    <p>Nenhuma imagem disponível</p>
                  </div>
                </div>
              )}
            </div>

            {/* Informações Básicas */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{land.title}</h1>
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{land.company?.city}, {land.company?.state}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {land.price_total && formatPrice(land.price_total)}
                  </div>
                  {land.price_per_sqm && (
                    <div className="text-sm text-gray-600">
                      {formatPrice(land.price_per_sqm)}/m²
                    </div>
                  )}
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2 mb-4">
                {land.is_featured && (
                  <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                    DESTAQUE
                  </span>
                )}
                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                  Terreno
                </span>
                {land.completeness && user && user.id === land.company_id && (
                  <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                    {land.completeness}% COMPLETO
                  </span>
                )}
              </div>

              {/* Descrição */}
              {land.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Descrição</h3>
                  <p className="text-gray-700 leading-relaxed">{land.description}</p>
                </div>
              )}

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'details'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Detalhes
                  </button>
                  {reviews.length > 0 && (
                    <button
                      onClick={() => setActiveTab('reviews')}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'reviews'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Avaliações ({reviews.length})
                    </button>
                  )}
                </nav>
              </div>

              {/* Conteúdo das Tabs */}
              {activeTab === 'details' && (
                <div className="space-y-6">
                  {/* Medidas */}
                  {(land.total_area_sqm || land.front_m || land.back_m) && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Medidas</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {land.total_area_sqm && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center mb-2">
                              <Ruler className="h-5 w-5 text-blue-600 mr-2" />
                              <span className="font-medium">Área Total</span>
                            </div>
                            <p className="text-lg font-semibold text-gray-900">
                              {land.total_area_sqm && formatArea(land.total_area_sqm)}
                            </p>
                          </div>
                        )}
                        {land.front_m && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center mb-2">
                              <Home className="h-5 w-5 text-blue-600 mr-2" />
                              <span className="font-medium">Frente</span>
                            </div>
                            <p className="text-lg font-semibold text-gray-900">
                              {land.front_m}m
                            </p>
                          </div>
                        )}
                        {land.back_m && (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center mb-2">
                              <Home className="h-5 w-5 text-blue-600 mr-2" />
                              <span className="font-medium">Fundos</span>
                            </div>
                            <p className="text-lg font-semibold text-gray-900">
                              {land.back_m}m
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Infraestrutura */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Infraestrutura</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[
                        { key: 'has_water', label: 'Água', icon: Droplets, color: 'blue' },
                        { key: 'has_electricity', label: 'Luz', icon: Zap, color: 'yellow' },
                        { key: 'has_sewage', label: 'Esgoto', icon: FileText, color: 'green' },
                        { key: 'has_paving', label: 'Pavimentação', icon: Home, color: 'gray' },
                        { key: 'has_sanitation', label: 'Saneamento', icon: FileText, color: 'purple' },
                      ].map(({ key, label, icon: Icon, color }) => (
                        <div key={key} className="flex items-center">
                          <Icon className={`h-5 w-5 mr-2 text-${color}-600`} />
                          <span className="text-gray-700">
                            {label}: {land[key as keyof Land] ? 'Sim' : 'Não'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Zoneamento */}
                  {land.zoning && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Zoneamento</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <span className="text-lg font-semibold text-gray-900 capitalize">
                          {land.zoning}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Documentos */}
                  {land.documents && land.documents.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Documentos Disponíveis</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-start">
                          <FileText className="h-5 w-5 text-gray-600 mr-3 mt-0.5" />
                          <div className="text-gray-700 whitespace-pre-line">
                            {land.documents.join('\n')}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && reviews.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center mb-4">
                    <div className="flex items-center mr-4">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-2xl ${
                            i < Math.floor(averageRating) ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="ml-2 text-lg font-semibold">
                        {averageRating.toFixed(1)} ({reviews.length} avaliações)
                      </span>
                    </div>
                  </div>
                  
                  {reviews.map((review) => (
                    <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center mb-1">
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                className={`text-sm ${
                                  i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <p className="font-medium text-gray-900">{review.reviewer?.name}</p>
                          {review.title && (
                            <p className="text-sm text-gray-600">{review.title}</p>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(review.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              {/* Informações da Empresa */}
              {land.company && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">Anunciado por</h3>
                    <ReportButton contentId={Number(id)} contentType={ContentType.Land} />
                  </div>
                  <div className="flex items-center mb-3">
                    {land.company.logo_url ? (
                      <img
                        src={land.company.logo_url}
                        alt={land.company.name}
                        className="w-12 h-12 rounded-full object-cover mr-3"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                        <span className="text-gray-600 font-bold">
                          {land.company.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-semibold text-gray-900">{land.company.name}</p>
                        {isVIP && (
                          <div className="flex items-center space-x-1">
                            <Crown className="w-4 h-4 text-yellow-500" />
                            <span className="text-xs font-semibold text-yellow-600">VIP</span>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{land.company.city}, {land.company.state}</p>
                    </div>
                  </div>
                  
                  {/* Avaliações da Empresa */}
                  {averageRating > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center mb-1">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-sm ${
                              i < Math.floor(averageRating) ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                          >
                            ★
                          </span>
                        ))}
                        <span className="ml-2 text-sm font-medium">
                          {averageRating.toFixed(1)} ({reviews.length})
                        </span>
                      </div>
                      <Link
                        to={`/company/${land.company.id}/reviews`}
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Ver todas as avaliações
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Botões de Ação */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowWhatsAppModal(true)}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center"
                >
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Contatar via WhatsApp
                </button>
              </div>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                {user && user.id === land.company_id && (
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>Visualizações</span>
                    </div>
                    <span className="font-semibold">{land.views_count}</span>
                  </div>
                )}
                {user && user.id === land.company_id && (
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span>Contatos WhatsApp</span>
                    </div>
                    <span className="font-semibold">{land.whatsapp_contact_count}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Aviso Anti-Golpe - Footer */}
        <AntiFraudWarning />
      </div>

      {/* Modal WhatsApp */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Contatar via WhatsApp
            </h3>
            <p className="text-gray-600 mb-6">
              Você será redirecionado para o WhatsApp para conversar com {land.company?.name}.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowWhatsAppModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleWhatsAppContact}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
