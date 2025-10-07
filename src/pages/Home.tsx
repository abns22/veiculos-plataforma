import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Star, MapPin, Calendar, Gauge, Car, Home as HomeIcon, Fuel, Settings } from 'lucide-react';
import { vehicleService, realEstateService, landService } from '../services/api';
import { Vehicle, RealEstate, Land } from '../types';
import { CategoryCard } from '../components/CategoryCard';
import { getPropertyImageUrl, getVehicleImageUrl } from '../utils/imageUtils';
import { HighlightBadge } from '../components/HighlightBadge';
import { PremiumBadge } from '../components/PremiumBadge';
import { useVIP } from '../contexts/VIPContext';

export const Home: React.FC = () => {
  const { highlightedAds, isVIP } = useVIP();
  
  // Debug VIP status
  console.log('Home - isVIP:', isVIP, 'type:', typeof isVIP);
  console.log('Home - Condição isVIP:', isVIP === true);
  console.log('Home - Condição !!isVIP:', !!isVIP);

  // Buscar todos os anúncios para a seção de destaques
  const { data: allVehicles, isLoading: isLoadingVehicles } = useQuery(
    'all-vehicles',
    () => vehicleService.getVehicles({ per_page: 50 }),
    {
      select: (response) => response?.data?.vehicles || [],
    }
  );

  const { data: allRealEstates, isLoading: isLoadingRealEstates } = useQuery(
    'all-real-estates',
    () => realEstateService.getRealEstates({ per_page: 50 }),
    {
        select: (response) => {
          const data = response?.data?.real_estates || response?.real_estates || [];
          return data;
        },
    }
  );

  const { data: allLands, isLoading: isLoadingLands } = useQuery(
    'all-lands',
    () => landService.getLands({ per_page: 50 }),
    {
        select: (response) => {
          const data = response?.data?.lands || response?.lands || [];
          return data;
        },
    }
  );

  // Função para calcular qualidade do anúncio
  const calculateQuality = (ad: any, type: 'vehicle' | 'realEstate' | 'land') => {
    if (type === 'vehicle') {
      return (ad.views_count || 0) + (ad.whatsapp_contact_count || 0) * 2;
    } else {
      return (ad.completeness || 0) + (ad.views_count || 0) + (ad.whatsapp_contact_count || 0) * 2;
    }
  };

  // Buscar melhores anúncios da plataforma
  const getBestAds = () => {
    
    const allAds: Array<{ type: 'vehicle' | 'realEstate' | 'land', data: any, quality: number }> = [];
    
    // Adicionar veículos
    if (allVehicles && allVehicles.length > 0) {
      allVehicles.forEach((vehicle: Vehicle) => {
        const quality = calculateQuality(vehicle, 'vehicle');
        allAds.push({ 
          type: 'vehicle', 
          data: vehicle, 
          quality: quality
        });
      });
    }
    
    // Adicionar imóveis
    if (allRealEstates && allRealEstates.length > 0) {
      allRealEstates.forEach((realEstate: RealEstate) => {
        const quality = calculateQuality(realEstate, 'realEstate');
        allAds.push({ 
          type: 'realEstate', 
          data: realEstate, 
          quality: quality
        });
      });
    }
    
    // Adicionar terrenos
    if (allLands && allLands.length > 0) {
      allLands.forEach((land: Land) => {
        const quality = calculateQuality(land, 'land');
        allAds.push({ 
          type: 'land', 
          data: land, 
          quality: quality
        });
      });
    }
    
    
    // Ordenar por qualidade (melhores primeiro) e limitar a 20 anúncios
    const result = allAds
      .sort((a, b) => b.quality - a.quality)
      .slice(0, 20);
    
    return result;
  };

  const featuredAds = getBestAds();
  const isLoadingFeatured = isLoadingVehicles || isLoadingRealEstates || isLoadingLands;









  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatMileage = (mileage: number) => {
    return `${mileage.toLocaleString('pt-BR')} km`;
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Categories Section */}
      <section className="pt-20 pb-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Explore por Categoria
            </h2>
            <p className="text-lg text-gray-600">
              Encontre exatamente o que você está procurando
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Vehicle Card */}
            <CategoryCard
              title="Veículos"
              subtitle="Carros, motos e veículos comerciais"
              description="Seu próximo veículo te espera"
              icon={Car}
              to="/search"
              gradientFrom="from-blue-500"
              gradientTo="to-blue-700"
              hoverColor="text-blue-600"
            />

            {/* Real Estate Card */}
            <CategoryCard
              title="Imóveis"
              subtitle="Casas, apartamentos e imóveis comerciais"
              description="Seu novo lar te espera"
              icon={HomeIcon}
              to="/real-estates"
              gradientFrom="from-green-500"
              gradientTo="to-green-700"
              hoverColor="text-green-600"
            />

            {/* Land Card */}
            <CategoryCard
              title="Terrenos"
              subtitle="Lotes, terrenos e propriedades rurais"
              description="Invista no seu futuro"
              icon={MapPin}
              to="/lands"
              gradientFrom="from-purple-500"
              gradientTo="to-purple-700"
              hoverColor="text-purple-600"
            />
          </div>

        </div>
      </section>

      {/* Featured Ads Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Destaques da Plataforma
            </h2>
            <p className="text-lg text-gray-600">
              Os melhores anúncios selecionados especialmente para você
            </p>
          </div>

          {isLoadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                    <div className="h-5 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredAds.map((ad, index) => {
                const isVehicle = ad.type === 'vehicle';
                const isRealEstate = ad.type === 'realEstate';
                const isLand = ad.type === 'land';
                
                const linkTo = isVehicle ? `/vehicles/${ad.data.id}` : 
                              isRealEstate ? `/real-estates/${ad.data.id}` : 
                              `/lands/${ad.data.id}`;
                
                // Verificar se o anúncio está destacado
                const adType = isVehicle ? 'vehicle' : isRealEstate ? 'real_estate' : 'land';
                const isHighlighted = highlightedAds.some(highlight => 
                  highlight.adId === ad.data.id && 
                  highlight.adType === adType && 
                  highlight.isActive
                );
                
                return (
                <Link
                    key={`featured-${ad.type}-${ad.data.id}`}
                    to={linkTo}
                  className={`card hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${
                    isVIP ? 'ring-1 ring-yellow-300' : ''
                  }`}
                >
                  <div className="relative">
                      {ad.data.images && ad.data.images.length > 0 ? (
                      <img
                          src={isVehicle ? getVehicleImageUrl(ad.data.images[0]) : getPropertyImageUrl(ad.data.images[0])}
                          alt={ad.data.title}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                          {isVehicle ? <Car className="h-12 w-12 text-gray-400" /> :
                           isRealEstate ? <HomeIcon className="h-12 w-12 text-gray-400" /> :
                           <HomeIcon className="h-12 w-12 text-gray-400" />}
                      </div>
                    )}
                    <div className="absolute top-2 left-2">
                      <HighlightBadge isHighlighted={isHighlighted} isVIP={isVIP} size="sm" />
                    </div>
                      <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold ${
                        isVehicle ? 'bg-blue-500' : isRealEstate ? 'bg-green-500' : 'bg-purple-500'
                      } text-white`}>
                        {isVehicle ? 'Veículo' : isRealEstate ? 'Imóvel' : 'Terreno'}
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-900 mb-3 line-clamp-2 text-lg leading-tight">
                        {ad.data.title}
                    </h3>
                      
                      <div className="space-y-3 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="truncate">{ad.data.company?.city}, {ad.data.company?.state}</span>
                        </div>
                        
                        {isVehicle && (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center text-gray-600">
                              <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="font-medium">{ad.data.year}</span>
                      </div>
                            {ad.data.mileage && (
                              <div className="flex items-center text-gray-600">
                                <Gauge className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="font-medium">{formatMileage(ad.data.mileage)}</span>
                        </div>
                      )}
                    </div>
                        )}
                        
                        {isRealEstate && (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center text-gray-600">
                              <HomeIcon className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="font-medium">{ad.data.bedrooms} quartos</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Gauge className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="font-medium">{ad.data.total_area_sqm} m²</span>
                    </div>
                  </div>
                        )}
                        
                        {isLand && (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center text-gray-600">
                              <Gauge className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="font-medium">{ad.data.total_area_sqm} m²</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Settings className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="font-medium">{ad.data.zoning}</span>
                            </div>
                      </div>
                    )}
                        
                        {isVehicle && (
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            {ad.data.fuel_type && (
                              <div className="flex items-center text-gray-600">
                                <Fuel className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="font-medium">{ad.data.fuel_type}</span>
                    </div>
                            )}
                            {ad.data.transmission && (
                              <div className="flex items-center text-gray-600">
                                <Settings className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="font-medium">{ad.data.transmission}</span>
                  </div>
                            )}
                    </div>
                        )}
                      </div>
                      
                      <div className="border-t pt-3">
                        <div className="text-2xl font-bold text-primary-600 mb-1">
                          {isVehicle ? formatPrice(ad.data.price) : 
                           isRealEstate ? formatPrice(ad.data.price_total) : 
                           formatPrice(ad.data.price_total)}
                        </div>
                    </div>
                  </div>
                </Link>
                );
              })}

            </div>
          )}
        </div>
      </section>
    </div>
  );
};