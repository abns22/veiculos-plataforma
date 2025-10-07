import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Search as SearchIcon, Filter, MapPin, Calendar, Fuel, Gauge } from 'lucide-react';
import { vehicleService, searchService } from '../services/api';
import { Vehicle, SearchFilters } from '../types';
import { HighlightBadge } from '../components/HighlightBadge';
import { PremiumBadge } from '../components/PremiumBadge';
import { useVIP } from '../contexts/VIPContext';

export const Search: React.FC = () => {
  const { highlightedAds, isVIP } = useVIP();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<SearchFilters>({
    page: 1,
    per_page: 12
  });
  const [showFilters, setShowFilters] = useState(false);

  // Buscar veículos
  const { data: vehiclesData, isLoading, error } = useQuery(
    ['vehicles', filters],
    () => searchService.searchVehicles(filters),
    {
      select: (response) => response.data,
    }
  );


  // Buscar opções de filtros
  const { data: filterOptions } = useQuery(
    'search-filters',
    () => searchService.getSearchFilters(),
    {
      select: (response) => response.data,
    }
  );

  useEffect(() => {
    const query = searchParams.get('q');
    if (query) {
      setFilters(prev => ({ ...prev, search: query }));
    }
  }, [searchParams]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => {
      const newFilters = {
        ...prev,
        [key]: value || undefined
      };
      
      // Reset página quando outros filtros mudarem (exceto quando mudando a própria página)
      if (key !== 'page') {
        newFilters.page = 1;
      }
      
      return newFilters;
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const search = formData.get('search') as string;
    if (search) {
      setFilters(prev => ({ ...prev, search }));
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatMileage = (mileage: number) => {
    return new Intl.NumberFormat('pt-BR').format(mileage) + ' km';
  };

  // Contar filtros ativos
  const getActiveFiltersCount = () => {
    return Object.keys(filters).filter(key => {
      const value = filters[key as keyof SearchFilters];
      return value !== undefined && value !== '' && value !== null;
    }).length;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Buscar Veículos
          </h1>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  name="search"
                  type="text"
                  placeholder="Buscar por marca, modelo, cidade..."
                  defaultValue={filters.search}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="btn-primary px-8"
              >
                Buscar
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="btn-secondary px-6 relative"
              >
                <Filter className="h-5 w-5 mr-2" />
                Filtros
                {activeFiltersCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Filtros ativos */}
          {activeFiltersCount > 0 && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-blue-800 mr-2">
                    Filtros ativos ({activeFiltersCount}):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(filters).map(([key, value]) => {
                      if (value === undefined || value === '' || value === null || key === 'page') return null;
                      
                      let displayValue = value;
                      if (key === 'price_min' || key === 'price_max') {
                        displayValue = `R$ ${new Intl.NumberFormat('pt-BR').format(Number(value))}`;
                      } else if (key === 'year_min' || key === 'year_max' || key === 'mileage_max') {
                        displayValue = `${value}${key.includes('mileage') ? ' km' : ''}`;
                      } else if (key === 'featured') {
                        displayValue = value ? 'Apenas destaques' : 'Sem destaques';
                      } else if (key === 'sort_by') {
                        const sortLabels = {
                          'created_at': 'Mais recentes',
                          'price': 'Preço',
                          'year': 'Ano',
                          'mileage': 'Quilometragem',
                          'views': 'Mais visualizados'
                        };
                        displayValue = sortLabels[value as keyof typeof sortLabels] || value;
                      } else if (key === 'sort_order') {
                        displayValue = value === 'asc' ? 'Crescente' : 'Decrescente';
                      }
                      
                      return (
                        <span
                          key={key}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {key.replace('_', ' ')}: {displayValue}
                          <button
                            onClick={() => handleFilterChange(key as keyof SearchFilters, undefined)}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
                <button
                  onClick={() => setFilters({})}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Limpar todos
                </button>
              </div>
            </div>
          )}

          {/* Filtros */}
          {showFilters && (
            <div className="card p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">Filtros de Busca</h3>
              
              {/* Primeira linha de filtros */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Marca */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Marca
                  </label>
                  <select
                    value={filters.brand || ''}
                    onChange={(e) => handleFilterChange('brand', e.target.value)}
                    className="input"
                  >
                    <option value="">Todas as marcas</option>
                    {filterOptions?.brands?.map((brand: string) => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                {/* Modelo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Modelo
                  </label>
                  <select
                    value={filters.model || ''}
                    onChange={(e) => handleFilterChange('model', e.target.value)}
                    className="input"
                  >
                    <option value="">Todos os modelos</option>
                    {filterOptions?.models?.map((model: string) => (
                      <option key={model} value={model}>{model}</option>
                    ))}
                  </select>
                </div>

                {/* Preço mínimo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço mínimo
                  </label>
                  <input
                    type="number"
                    value={filters.price_min || ''}
                    onChange={(e) => handleFilterChange('price_min', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 20000"
                    className="input"
                  />
                </div>

                {/* Preço máximo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço máximo
                  </label>
                  <input
                    type="number"
                    value={filters.price_max || ''}
                    onChange={(e) => handleFilterChange('price_max', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 100000"
                    className="input"
                  />
                </div>
              </div>

              {/* Segunda linha de filtros */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Ano mínimo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ano mínimo
                  </label>
                  <input
                    type="number"
                    value={filters.year_min || ''}
                    onChange={(e) => handleFilterChange('year_min', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 2015"
                    className="input"
                  />
                </div>

                {/* Ano máximo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ano máximo
                  </label>
                  <input
                    type="number"
                    value={filters.year_max || ''}
                    onChange={(e) => handleFilterChange('year_max', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 2023"
                    className="input"
                  />
                </div>

                {/* Combustível */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Combustível
                  </label>
                  <select
                    value={filters.fuel_type || ''}
                    onChange={(e) => handleFilterChange('fuel_type', e.target.value)}
                    className="input"
                  >
                    <option value="">Todos</option>
                    {filterOptions?.fuel_types?.map((fuel: string) => (
                      <option key={fuel} value={fuel}>{fuel}</option>
                    ))}
                  </select>
                </div>

                {/* Transmissão */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Transmissão
                  </label>
                  <select
                    value={filters.transmission || ''}
                    onChange={(e) => handleFilterChange('transmission', e.target.value)}
                    className="input"
                  >
                    <option value="">Todas</option>
                    {filterOptions?.transmissions?.map((transmission: string) => (
                      <option key={transmission} value={transmission}>{transmission}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Terceira linha de filtros */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Cor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cor
                  </label>
                  <select
                    value={filters.color || ''}
                    onChange={(e) => handleFilterChange('color', e.target.value)}
                    className="input"
                  >
                    <option value="">Todas as cores</option>
                    {filterOptions?.colors?.map((color: string) => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </div>

                {/* Número de portas */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Portas
                  </label>
                  <select
                    value={filters.doors || ''}
                    onChange={(e) => handleFilterChange('doors', e.target.value ? Number(e.target.value) : undefined)}
                    className="input"
                  >
                    <option value="">Todas</option>
                    <option value="2">2 portas</option>
                    <option value="4">4 portas</option>
                    <option value="5">5 portas</option>
                  </select>
                </div>

                {/* Quilometragem máxima */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quilometragem máxima
                  </label>
                  <input
                    type="number"
                    value={filters.mileage_max || ''}
                    onChange={(e) => handleFilterChange('mileage_max', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Ex: 100000"
                    className="input"
                  />
                </div>

                {/* Cidade */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cidade
                  </label>
                  <select
                    value={filters.city || ''}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    className="input"
                  >
                    <option value="">Todas as cidades</option>
                    {filterOptions?.cities?.map((city: string) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quarta linha de filtros */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={filters.state || ''}
                    onChange={(e) => handleFilterChange('state', e.target.value)}
                    className="input"
                  >
                    <option value="">Todos os estados</option>
                    {filterOptions?.states?.map((state: string) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                {/* Ordenação */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ordenar por
                  </label>
                  <select
                    value={filters.sort_by || 'created_at'}
                    onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                    className="input"
                  >
                    <option value="created_at">Mais recentes</option>
                    <option value="price">Preço</option>
                    <option value="year">Ano</option>
                    <option value="mileage">Quilometragem</option>
                    <option value="views">Mais visualizados</option>
                  </select>
                </div>

                {/* Ordem */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ordem
                  </label>
                  <select
                    value={filters.sort_order || 'desc'}
                    onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                    className="input"
                  >
                    <option value="desc">Decrescente</option>
                    <option value="asc">Crescente</option>
                  </select>
                </div>

                {/* Destaque */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Destaque
                  </label>
                  <select
                    value={filters.featured === undefined ? '' : filters.featured.toString()}
                    onChange={(e) => handleFilterChange('featured', e.target.value === '' ? undefined : e.target.value === 'true')}
                    className="input"
                  >
                    <option value="">Todos</option>
                    <option value="true">Apenas destaques</option>
                    <option value="false">Sem destaques</option>
                  </select>
                </div>
              </div>

              {/* Botões de ação */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setFilters({})}
                  className="btn-secondary"
                >
                  Limpar filtros
                </button>
                <div className="text-sm text-gray-500">
                  {vehiclesData?.pagination?.total || 0} veículos encontrados
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading || !vehiclesData ? (
            // Loading skeleton
            [...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : vehiclesData?.vehicles?.length > 0 ? (
            vehiclesData.vehicles.map((vehicle: Vehicle) => {
              // Verificar se o veículo está destacado
              const isHighlighted = highlightedAds.some(highlight => 
                highlight.adId === vehicle.id && 
                highlight.adType === 'vehicle' && 
                highlight.isActive
              );
              
              return (
              <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`} className={`card hover:shadow-lg transition-shadow duration-300 cursor-pointer ${
                isVIP ? 'ring-1 ring-yellow-300' : ''
              }`}>
                <div className="relative">
                  {vehicle.images && vehicle.images.length > 0 ? (
                    <img
                      src={vehicle.images[0]}
                      alt={vehicle.title}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                      <span className="text-gray-400">Sem imagem</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <HighlightBadge isHighlighted={isHighlighted} isVIP={isVIP} size="sm" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {vehicle.title}
                  </h3>
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    {vehicle.company?.city}, {vehicle.company?.state}
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {vehicle.year}
                    </div>
                    {vehicle.mileage && (
                      <div className="flex items-center">
                        <Gauge className="h-4 w-4 mr-1" />
                        {formatMileage(vehicle.mileage)}
                      </div>
                    )}
                    {vehicle.fuel_type && (
                      <div className="flex items-center">
                        <Fuel className="h-4 w-4 mr-1" />
                        {vehicle.fuel_type}
                      </div>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-primary-600">
                    {formatPrice(vehicle.price)}
                  </div>
                </div>
              </Link>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">Nenhum veículo encontrado</p>
              <p className="text-gray-400">Tente ajustar os filtros de busca</p>
            </div>
          )}
        </div>

        {/* Paginação */}
        {vehiclesData?.pagination && vehiclesData.pagination.pages > 1 && (
          <div className="mt-8 flex justify-center">
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => handleFilterChange('page', vehiclesData.pagination.page - 1)}
                disabled={!vehiclesData.pagination.has_prev}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, vehiclesData.pagination.pages) }, (_, i) => {
                  const pageNum = i + 1;
                  const isCurrentPage = pageNum === vehiclesData.pagination.page;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handleFilterChange('page', pageNum)}
                      className={`px-3 py-2 text-sm rounded-md ${
                        isCurrentPage
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button 
                onClick={() => handleFilterChange('page', vehiclesData.pagination.page + 1)}
                disabled={!vehiclesData.pagination.has_next}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Próxima
              </button>
            </div>
            
            <div className="ml-4 text-sm text-gray-600">
              Mostrando {((vehiclesData.pagination.page - 1) * vehiclesData.pagination.per_page) + 1} a{' '}
              {Math.min(vehiclesData.pagination.page * vehiclesData.pagination.per_page, vehiclesData.pagination.total)} de{' '}
              {vehiclesData.pagination.total} veículos
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
