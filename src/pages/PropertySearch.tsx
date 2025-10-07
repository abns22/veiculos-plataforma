import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Search, Filter, MapPin, Bed, Bath, Square, Car, Star } from 'lucide-react';
import { propertyService } from '../services/api';
import { RealEstate, PropertyFilters } from '../types';
import ImageGallery from '../components/ImageGallery';

const PropertySearch: React.FC = () => {
  const [filters, setFilters] = useState<PropertyFilters>({
    search: '',
    property_type: '',
    bedrooms_min: undefined,
    bedrooms_max: undefined,
    bathrooms_min: undefined,
    bathrooms_max: undefined,
    price_min: undefined,
    price_max: undefined,
    area_min: undefined,
    area_max: undefined,
    city: '',
    state: '',
    featured: undefined,
    has_balcony: undefined,
    has_suite: undefined,
    has_elevator: undefined,
    has_pool: undefined,
    has_parking: undefined,
    sort_by: 'created_at',
    sort_order: 'desc',
    page: 1
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [properties, setProperties] = useState<RealEstate[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Buscar imóveis
  const { data: propertiesData, isLoading } = useQuery(
    ['properties-search', filters],
    () => propertyService.getProperties(filters),
    {
      select: (response) => response.data,
    }
  );

  // Atualizar lista de imóveis quando dados mudarem
  useEffect(() => {
    if (propertiesData?.properties) {
      if (filters.page === 1) {
        setProperties(propertiesData.properties);
      } else {
        setProperties(prev => [...prev, ...propertiesData.properties]);
      }
      setHasMore(propertiesData.pagination?.has_next || false);
    }
  }, [propertiesData, filters.page]);

  // Resetar paginação quando filtros mudarem
  useEffect(() => {
    setCurrentPage(1);
    setProperties([]);
  }, [filters.search, filters.property_type, filters.bedrooms_min, filters.bedrooms_max,
      filters.bathrooms_min, filters.bathrooms_max, filters.price_min, filters.price_max,
      filters.area_min, filters.area_max, filters.city, filters.state, filters.featured,
      filters.has_balcony, filters.has_suite, filters.has_elevator, filters.has_pool,
      filters.has_parking, filters.sort_by, filters.sort_order]);

  const handleFilterChange = (key: keyof PropertyFilters, value: any) => {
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

  const getPropertyTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      'apartment': 'Apartamento',
      'house': 'Casa',
      'store': 'Loja',
      'warehouse': 'Galpão',
      'office': 'Escritório'
    };
    return labels[type] || type;
  };

  if (isLoading && properties.length === 0) {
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Buscar Imóveis</h1>
          <p className="text-gray-600">Encontre o imóvel ideal para você</p>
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
                  placeholder="Buscar por título, descrição ou endereço..."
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
                {/* Tipo de propriedade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo
                  </label>
                  <select
                    value={filters.property_type || ''}
                    onChange={(e) => handleFilterChange('property_type', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Todos os tipos</option>
                    <option value="apartment">Apartamento</option>
                    <option value="house">Casa</option>
                    <option value="store">Loja</option>
                    <option value="warehouse">Galpão</option>
                    <option value="office">Escritório</option>
                  </select>
                </div>

                {/* Quartos */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quartos
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={filters.bedrooms_min || ''}
                      onChange={(e) => handleFilterChange('bedrooms_min', e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="Mín"
                      className="input-field flex-1"
                    />
                    <input
                      type="number"
                      value={filters.bedrooms_max || ''}
                      onChange={(e) => handleFilterChange('bedrooms_max', e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="Máx"
                      className="input-field flex-1"
                    />
                  </div>
                </div>

                {/* Banheiros */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banheiros
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={filters.bathrooms_min || ''}
                      onChange={(e) => handleFilterChange('bathrooms_min', e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="Mín"
                      className="input-field flex-1"
                    />
                    <input
                      type="number"
                      value={filters.bathrooms_max || ''}
                      onChange={(e) => handleFilterChange('bathrooms_max', e.target.value ? parseInt(e.target.value) : undefined)}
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

                {/* Características */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Características
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_balcony || false}
                        onChange={(e) => handleFilterChange('has_balcony', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Varanda</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_suite || false}
                        onChange={(e) => handleFilterChange('has_suite', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Suíte</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_elevator || false}
                        onChange={(e) => handleFilterChange('has_elevator', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Elevador</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_pool || false}
                        onChange={(e) => handleFilterChange('has_pool', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Piscina</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.has_parking || false}
                        onChange={(e) => handleFilterChange('has_parking', e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">Garagem</span>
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
                    <option value="bedrooms">Mais quartos</option>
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
            {propertiesData?.pagination?.total || 0} imóveis encontrados
          </p>
        </div>

        {/* Lista de imóveis */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
              {/* Imagem */}
              <div className="aspect-video bg-gray-200">
                {property.images && property.images.length > 0 ? (
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span>Sem imagem</span>
                  </div>
                )}
                {property.is_featured && (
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
                    {property.title}
                  </h3>
                  <span className="text-xl font-bold text-primary-600">
                    {property.price_total && formatPrice(property.price_total)}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-3">
                  {property.property_type && (
                    <span className="capitalize">{getPropertyTypeLabel(property.property_type)}</span>
                  )}
                  {property.address && (
                    <span className="flex items-center mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      {property.address}
                    </span>
                  )}
                </p>

                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  {property.bedrooms && (
                    <div className="flex items-center">
                      <Bed className="h-4 w-4 mr-1" />
                      {property.bedrooms}
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="flex items-center">
                      <Bath className="h-4 w-4 mr-1" />
                      {property.bathrooms}
                    </div>
                  )}
                  {property.built_area_sqm && (
                    <div className="flex items-center">
                      <Square className="h-4 w-4 mr-1" />
                      {formatArea(property.built_area_sqm)}
                    </div>
                  )}
                  {property.parking_spaces && property.parking_spaces > 0 && (
                    <div className="flex items-center">
                      <Car className="h-4 w-4 mr-1" />
                      {property.parking_spaces}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{property.views_count || 0} visualizações</span>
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
              {isLoading ? 'Carregando...' : 'Ver mais imóveis'}
            </button>
          </div>
        )}

        {/* Mensagem quando não há resultados */}
        {properties.length === 0 && !isLoading && (
          <div className="card p-8 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum imóvel encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              Tente ajustar os filtros de busca para encontrar mais opções
            </p>
            <button
              onClick={() => setFilters({
                search: '',
                property_type: '',
                bedrooms_min: undefined,
                bedrooms_max: undefined,
                bathrooms_min: undefined,
                bathrooms_max: undefined,
                price_min: undefined,
                price_max: undefined,
                area_min: undefined,
                area_max: undefined,
                city: '',
                state: '',
                featured: undefined,
                has_balcony: undefined,
                has_suite: undefined,
                has_elevator: undefined,
                has_pool: undefined,
                has_parking: undefined,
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

export default PropertySearch;
