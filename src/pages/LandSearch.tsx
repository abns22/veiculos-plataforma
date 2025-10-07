import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Search, Filter, MapPin, Square, Star, Droplets, Zap, Wrench, Map } from 'lucide-react';
import { landService } from '../services/api';
import { Land, LandFilters } from '../types';
import ImageGallery from '../components/ImageGallery';

const LandSearch: React.FC = () => {
  const [filters, setFilters] = useState<LandFilters>({
    search: '',
    zoning: '',
    area_min: undefined,
    area_max: undefined,
    price_min: undefined,
    price_max: undefined,
    city: '',
    state: '',
    featured: undefined,
    has_water: undefined,
    has_electricity: undefined,
    has_sewage: undefined,
    has_paving: undefined,
    financing_available: undefined,
    sort_by: 'created_at',
    sort_order: 'desc',
    page: 1
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [lands, setLands] = useState<Land[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Buscar terrenos
  const { data: landsData, isLoading } = useQuery(
    ['lands-search', filters],
    () => landService.getLands(filters),
    {
      select: (response) => response?.data || { lands: [], pagination: {} },
    }
  );

  // Atualizar lista de terrenos quando dados mudarem
  useEffect(() => {
    if (landsData?.lands) {
      if (filters.page === 1) {
        setLands(landsData.lands);
      } else {
        setLands(prev => [...prev, ...landsData.lands]);
      }
      setHasMore(landsData.pagination?.has_next || false);
    }
  }, [landsData, filters.page]);

  // Resetar paginação quando filtros mudarem
  useEffect(() => {
    setCurrentPage(1);
    setLands([]);
  }, [filters.search, filters.zoning, filters.area_min, filters.area_max,
      filters.price_min, filters.price_max, filters.city, filters.state,
      filters.featured, filters.has_water, filters.has_electricity,
      filters.has_sewage, filters.has_paving, filters.financing_available,
      filters.sort_by, filters.sort_order]);

  const handleFilterChange = (key: keyof LandFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    setCurrentPage(1);
  };

  const handleLoadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    setFilters(prev => ({ ...prev, page: nextPage }));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const formatArea = (area: number) => {
    return `${area.toLocaleString('pt-BR')} m²`;
  };

  const getZoningLabel = (zoning: string | undefined) => {
    if (!zoning) return '';
    const labels: { [key: string]: string } = {
      'residencial': 'Residencial',
      'comercial': 'Comercial',
      'rural': 'Rural',
      'industrial': 'Industrial'
    };
    return labels[zoning] || zoning;
  };

  if (isLoading && lands.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Buscar Terrenos</h1>
          <p className="text-gray-600">Encontre o terreno ideal para seu projeto</p>
        </div>

        {/* Barra de busca e filtros */}
        <div className="card p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Busca principal */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Buscar por título, descrição ou localização..."
                  className="pl-10 input-field w-full"
                />
              </div>
            </div>

            {/* Botão de filtros */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filtros
            </button>
          </div>

          {/* Filtros expandidos */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Zoneamento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zoneamento
                  </label>
                  <select
                    value={filters.zoning || ''}
                    onChange={(e) => handleFilterChange('zoning', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Todos os tipos</option>
                    <option value="residencial">Residencial</option>
                    <option value="comercial">Comercial</option>
                    <option value="rural">Rural</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </div>

                {/* Área */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Área (m²)
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={filters.area_min || ''}
                      onChange={(e) => handleFilterChange('area_min', e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Mín"
                      className="input-field flex-1"
                    />
                    <input
                      type="number"
                      value={filters.area_max || ''}
                      onChange={(e) => handleFilterChange('area_max', e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Máx"
                      className="input-field flex-1"
                    />
                  </div>
                </div>

                {/* Preço */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={filters.price_min || ''}
                      onChange={(e) => handleFilterChange('price_min', e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Mín"
                      className="input-field flex-1"
                    />
                    <input
                      type="number"
                      value={filters.price_max || ''}
                      onChange={(e) => handleFilterChange('price_max', e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Máx"
                      className="input-field flex-1"
                    />
                  </div>
                </div>

                {/* Infraestrutura */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Infraestrutura
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_water || false}
                        onChange={(e) => handleFilterChange('has_water', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm flex items-center">
                        <Droplets className="h-4 w-4 mr-1" />
                        Água
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_electricity || false}
                        onChange={(e) => handleFilterChange('has_electricity', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm flex items-center">
                        <Zap className="h-4 w-4 mr-1" />
                        Luz
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_sewage || false}
                        onChange={(e) => handleFilterChange('has_sewage', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm flex items-center">
                        <Wrench className="h-4 w-4 mr-1" />
                        Esgoto
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_paving || false}
                        onChange={(e) => handleFilterChange('has_paving', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm flex items-center">
                        <Map className="h-4 w-4 mr-1" />
                        Pavimentado
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.financing_available || false}
                        onChange={(e) => handleFilterChange('financing_available', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Financiamento</span>
                    </label>
                  </div>
                </div>

                {/* Ordenação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ordenar por
                  </label>
                  <select
                    value={filters.sort_by || 'created_at'}
                    onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                    className="input-field"
                  >
                    <option value="created_at">Mais recentes</option>
                    <option value="price">Menor preço</option>
                    <option value="area">Maior área</option>
                    <option value="views">Mais visualizados</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resultados */}
        <div className="mb-6">
          <p className="text-gray-600">
            {landsData?.pagination?.total || 0} terrenos encontrados
          </p>
        </div>

        {/* Lista de terrenos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lands.map((land) => (
            <div key={land.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
              {/* Imagem */}
              <div className="aspect-video bg-gray-200">
                {land.images && land.images.length > 0 ? (
                  <img
                    src={land.images[0]}
                    alt={land.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span>Sem imagem</span>
                  </div>
                )}
                {land.is_featured && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    <Star className="h-3 w-3 inline mr-1" />
                    Destaque
                  </div>
                )}
              </div>

              {/* Conteúdo */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {land.title}
                  </h3>
                  <div className="text-right">
                    <span className="text-xl font-bold text-primary-600">
                       {land.price_total && formatPrice(land.price_total)}
                    </span>
                    {land.price_per_sqm && (
                      <div className="text-sm text-gray-500">
                        {formatPrice(land.price_per_sqm)}/m²
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">
                  {land.zoning && (
                    <span className="capitalize">{getZoningLabel(land.zoning)}</span>
                  )}
                  <span className="flex items-center mt-1">
                    <Square className="h-4 w-4 mr-1" />
                    {land.total_area_sqm && formatArea(land.total_area_sqm)}
                    {land.front_m && land.back_m && ` • ${land.front_m}m x ${land.back_m}m`}
                  </span>
                </p>

                {/* Infraestrutura */}
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  {land.has_water && (
                    <div className="flex items-center text-blue-600">
                      <Droplets className="h-4 w-4 mr-1" />
                      Água
                    </div>
                  )}
                  {land.has_electricity && (
                    <div className="flex items-center text-yellow-600">
                      <Zap className="h-4 w-4 mr-1" />
                      Luz
                    </div>
                  )}
                  {land.has_sewage && (
                    <div className="flex items-center text-green-600">
                      <Wrench className="h-4 w-4 mr-1" />
                      Esgoto
                    </div>
                  )}
                  {land.has_paving && (
                    <div className="flex items-center text-gray-600">
                      <Map className="h-4 w-4 mr-1" />
                      Pavimentado
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{land.views_count || 0} visualizações</span>
                    {land.financing_available && (
                      <span className="text-green-600 font-medium">Financiamento</span>
                    )}
                  </div>
                  <button className="btn-primary text-sm">
                    Ver detalhes
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Botão Ver mais */}
        {hasMore && (
          <div className="text-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="btn-secondary"
            >
              {isLoading ? 'Carregando...' : 'Ver mais terrenos'}
            </button>
          </div>
        )}

        {/* Mensagem quando não há resultados */}
        {lands.length === 0 && !isLoading && (
          <div className="card p-8 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum terreno encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              Tente ajustar os filtros de busca para encontrar mais opções
            </p>
            <button
              onClick={() => setFilters({
                search: '',
                zoning: '',
                area_min: undefined,
                area_max: undefined,
                price_min: undefined,
                price_max: undefined,
                city: '',
                state: '',
                featured: undefined,
                has_water: undefined,
                has_electricity: undefined,
                has_sewage: undefined,
                has_paving: undefined,
                financing_available: undefined,
                sort_by: 'created_at',
                sort_order: 'desc',
                page: 1
              })}
              className="btn-primary"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandSearch;
