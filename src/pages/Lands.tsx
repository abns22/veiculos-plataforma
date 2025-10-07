import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { MapPin, Ruler, Zap, Droplets, Home, DollarSign, Eye, MessageCircle } from 'lucide-react';
import { landService } from '../services/api';
import { Land } from '../types';
import { Pagination } from '../components/Pagination';
import { HighlightBadge } from '../components/HighlightBadge';
import { PremiumBadge } from '../components/PremiumBadge';
import { useVIP } from '../contexts/VIPContext';

export const Lands: React.FC = () => {
  const { highlightedAds, isVIP } = useVIP();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_area: searchParams.get('min_area') || '',
    max_area: searchParams.get('max_area') || '',
    zoning: searchParams.get('zoning') || '',
    status: searchParams.get('status') || 'for_sale'
  });
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'));

  // Buscar terrenos
  const { data, isLoading, error, refetch } = useQuery(
    ['lands', filters, currentPage],
    () => landService.getLands({
      page: currentPage,
      per_page: 20,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [
          key,
          value ? (key.includes('price') || key.includes('area') ? parseFloat(value) : value) : undefined
        ])
      )
    }),
    {
      select: (response) => response,
    }
  );

  // Atualizar URL quando filtros ou página mudarem
  useEffect(() => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    
    if (currentPage > 1) params.set('page', currentPage.toString());
    
    setSearchParams(params);
  }, [filters, currentPage, setSearchParams]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      min_price: '',
      max_price: '',
      min_area: '',
      max_area: '',
      zoning: '',
      status: 'for_sale'
    });
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const getCompletenessColor = (completeness?: number) => {
    if (!completeness) return 'bg-gray-200';
    if (completeness >= 80) return 'bg-green-500';
    if (completeness >= 60) return 'bg-yellow-500';
    if (completeness >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6">
                  <div className="h-48 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar terrenos</h2>
            <p className="text-gray-600 mb-4">Não foi possível carregar a lista de terrenos.</p>
            <button
              onClick={() => refetch()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  const lands: Land[] = data?.lands || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Terrenos e Lotes</h1>
          <p className="text-gray-600">
            Encontre o terreno ideal para seu projeto. {lands.length} terrenos disponíveis.
          </p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preço Mínimo
              </label>
              <input
                type="number"
                placeholder="R$ 0"
                value={filters.min_price}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preço Máximo
              </label>
              <input
                type="number"
                placeholder="R$ 1.000.000"
                value={filters.max_price}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Área Mínima (m²)
              </label>
              <input
                type="number"
                placeholder="100"
                value={filters.min_area}
                onChange={(e) => handleFilterChange('min_area', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Zoneamento
              </label>
              <select
                value={filters.zoning}
                onChange={(e) => handleFilterChange('zoning', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos</option>
                <option value="residencial">Residencial</option>
                <option value="comercial">Comercial</option>
                <option value="rural">Rural</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => {
                setCurrentPage(1);
                refetch();
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Aplicar Filtros
            </button>
            <button
              onClick={clearFilters}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
            >
              Limpar
            </button>
          </div>
        </div>

        {/* Lista de Terrenos */}
        {lands.length === 0 ? (
          <div className="text-center py-12">
            <Home className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum terreno encontrado</h3>
            <p className="text-gray-600">Tente ajustar os filtros para encontrar mais opções.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lands.map((land) => {
              // Verificar se o terreno está destacado
              const isHighlighted = highlightedAds.some(highlight => 
                highlight.adId === land.id && 
                highlight.adType === 'land' && 
                highlight.isActive
              );
              
              return (
                <div key={land.id} className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${
                  isVIP ? 'ring-1 ring-yellow-300' : ''
                }`}>
                <Link to={`/lands/${land.id}`}>
                  {/* Imagem */}
                  <div className="relative h-48 bg-gray-200">
                    {land.images && land.images.length > 0 ? (
                      <img
                        src={`http://localhost:5000/uploads/${land.images[0]}`}
                        alt={land.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `data:image/svg+xml;base64,${btoa(`<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="300" fill="#f3f4f6"/><text x="200" y="160" text-anchor="middle" font-family="Arial" font-size="16" fill="#6b7280">Sem Imagem</text></svg>`)}`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Home className="h-12 w-12" />
                      </div>
                    )}
                    
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex gap-2">
                      <HighlightBadge isHighlighted={isHighlighted} isVIP={isVIP} size="sm" />
                      <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                        Terreno
                      </span>
                    </div>

                  </div>

                  {/* Conteúdo */}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {land.title}
                    </h3>
                    
                    <div className="space-y-2 mb-4">
                      {land.total_area_sqm && (
                        <div className="flex items-center text-gray-600">
                          <Ruler className="h-4 w-4 mr-2" />
                          <span className="text-sm">{land.total_area_sqm && formatArea(land.total_area_sqm)}</span>
                        </div>
                      )}
                      
                      {land.zoning && (
                        <div className="flex items-center text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span className="text-sm capitalize">{land.zoning}</span>
                        </div>
                      )}

                      <div className="flex items-center text-gray-600">
                        <DollarSign className="h-4 w-4 mr-2" />
                        <span className="text-sm font-semibold">{land.price_total && formatPrice(land.price_total)}</span>
                      </div>
                    </div>

                    {/* Infraestrutura */}
                    <div className="flex items-center gap-4 mb-4">
                      {land.has_water && (
                        <div className="flex items-center text-blue-600" title="Água">
                          <Droplets className="h-4 w-4" />
                        </div>
                      )}
                      {land.has_electricity && (
                        <div className="flex items-center text-yellow-600" title="Luz">
                          <Zap className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        <span>{land.views_count}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        <span>{land.whatsapp_contact_count}</span>
                      </div>
                    </div>
                  </div>
                </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Paginação */}
        {data?.pagination && data.pagination.pages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={currentPage}
              totalPages={data.pagination.pages}
              onPageChange={handlePageChange}
              totalItems={data.pagination.total}
              itemsPerPage={20}
            />
          </div>
        )}
      </div>
    </div>
  );
};
