import React, { useState } from 'react';
import { Search, Filter, X, MapPin, DollarSign, Ruler, Bed, Bath, Car, Home } from 'lucide-react';

interface AdvancedSearchProps {
  onSearch: (filters: any) => void;
  onClear: () => void;
  category: 'vehicles' | 'lands' | 'real-estates';
  className?: string;
}

export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  onSearch,
  onClear,
  category,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    // Comuns
    min_price: '',
    max_price: '',
    location: '',
    
    // Veículos
    brand: '',
    model: '',
    year_min: '',
    year_max: '',
    fuel_type: '',
    transmission: '',
    mileage_max: '',
    
    // Terrenos
    min_area: '',
    max_area: '',
    zoning: '',
    status: 'for_sale',
    
    // Imóveis
    property_type: '',
    min_bedrooms: '',
    min_bathrooms: '',
    min_parking: ''
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    const searchFilters = {
      search: searchTerm.trim(),
      ...filters
    };
    
    // Remove empty values
    Object.keys(searchFilters).forEach(key => {
      if (searchFilters[key as keyof typeof searchFilters] === '') {
        delete searchFilters[key as keyof typeof searchFilters];
      }
    });
    
    onSearch(searchFilters);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilters({
      min_price: '',
      max_price: '',
      location: '',
      brand: '',
      model: '',
      year_min: '',
      year_max: '',
      fuel_type: '',
      transmission: '',
      mileage_max: '',
      min_area: '',
      max_area: '',
      zoning: '',
      status: 'for_sale',
      property_type: '',
      min_bedrooms: '',
      min_bathrooms: '',
      min_parking: ''
    });
    onClear();
  };

  const getCategoryIcon = () => {
    switch (category) {
      case 'vehicles':
        return <Car className="h-5 w-5" />;
      case 'lands':
        return <MapPin className="h-5 w-5" />;
      case 'real-estates':
        return <Home className="h-5 w-5" />;
      default:
        return <Search className="h-5 w-5" />;
    }
  };

  const getCategoryLabel = () => {
    switch (category) {
      case 'vehicles':
        return 'Veículos';
      case 'lands':
        return 'Terrenos';
      case 'real-estates':
        return 'Imóveis';
      default:
        return 'Busca';
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search Bar */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Buscar ${getCategoryLabel().toLowerCase()}...`}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center px-4 py-2 border rounded-lg transition-colors ${
            isOpen
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Filter className="h-4 w-4 mr-2" />
          Filtros
        </button>
        
        {searchTerm && (
          <button
            onClick={handleClear}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Advanced Filters Panel */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-6 z-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              {getCategoryIcon()}
              <span className="ml-2">Filtros Avançados - {getCategoryLabel()}</span>
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Filtros comuns */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="h-4 w-4 inline mr-1" />
                Localização
              </label>
              <input
                type="text"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                placeholder="Cidade, bairro..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <DollarSign className="h-4 w-4 inline mr-1" />
                Preço Mínimo
              </label>
              <input
                type="number"
                value={filters.min_price}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
                placeholder="R$ 0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <DollarSign className="h-4 w-4 inline mr-1" />
                Preço Máximo
              </label>
              <input
                type="number"
                value={filters.max_price}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
                placeholder="R$ 1.000.000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filtros específicos para veículos */}
            {category === 'vehicles' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Marca
                  </label>
                  <input
                    type="text"
                    value={filters.brand}
                    onChange={(e) => handleFilterChange('brand', e.target.value)}
                    placeholder="Ex: Toyota, Honda..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Modelo
                  </label>
                  <input
                    type="text"
                    value={filters.model}
                    onChange={(e) => handleFilterChange('model', e.target.value)}
                    placeholder="Ex: Civic, Corolla..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ano Mínimo
                  </label>
                  <input
                    type="number"
                    value={filters.year_min}
                    onChange={(e) => handleFilterChange('year_min', e.target.value)}
                    placeholder="2020"
                    min="1990"
                    max={new Date().getFullYear()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ano Máximo
                  </label>
                  <input
                    type="number"
                    value={filters.year_max}
                    onChange={(e) => handleFilterChange('year_max', e.target.value)}
                    placeholder={new Date().getFullYear().toString()}
                    min="1990"
                    max={new Date().getFullYear()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Combustível
                  </label>
                  <select
                    value={filters.fuel_type}
                    onChange={(e) => handleFilterChange('fuel_type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    <option value="gasoline">Gasolina</option>
                    <option value="ethanol">Etanol</option>
                    <option value="flex">Flex</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Elétrico</option>
                    <option value="hybrid">Híbrido</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Transmissão
                  </label>
                  <select
                    value={filters.transmission}
                    onChange={(e) => handleFilterChange('transmission', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todas</option>
                    <option value="manual">Manual</option>
                    <option value="automatic">Automática</option>
                    <option value="semi-automatic">Semi-automática</option>
                  </select>
                </div>
              </>
            )}

            {/* Filtros específicos para terrenos */}
            {category === 'lands' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Ruler className="h-4 w-4 inline mr-1" />
                    Área Mínima (m²)
                  </label>
                  <input
                    type="number"
                    value={filters.min_area}
                    onChange={(e) => handleFilterChange('min_area', e.target.value)}
                    placeholder="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Ruler className="h-4 w-4 inline mr-1" />
                    Área Máxima (m²)
                  </label>
                  <input
                    type="number"
                    value={filters.max_area}
                    onChange={(e) => handleFilterChange('max_area', e.target.value)}
                    placeholder="10000"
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="for_sale">À Venda</option>
                    <option value="exchange">Permuta</option>
                    <option value="reserved">Reservado</option>
                  </select>
                </div>
              </>
            )}

            {/* Filtros específicos para imóveis */}
            {category === 'real-estates' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo do Imóvel
                  </label>
                  <select
                    value={filters.property_type}
                    onChange={(e) => handleFilterChange('property_type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    <option value="apartment">Apartamento</option>
                    <option value="house">Casa</option>
                    <option value="store">Loja</option>
                    <option value="warehouse">Galpão</option>
                    <option value="office">Escritório</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Bed className="h-4 w-4 inline mr-1" />
                    Quartos Mínimos
                  </label>
                  <select
                    value={filters.min_bedrooms}
                    onChange={(e) => handleFilterChange('min_bedrooms', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Bath className="h-4 w-4 inline mr-1" />
                    Banheiros Mínimos
                  </label>
                  <select
                    value={filters.min_bathrooms}
                    onChange={(e) => handleFilterChange('min_bathrooms', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todos</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Car className="h-4 w-4 inline mr-1" />
                    Vagas Mínimas
                  </label>
                  <select
                    value={filters.min_parking}
                    onChange={(e) => handleFilterChange('min_parking', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Todas</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={handleClear}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Limpar Filtros
            </button>
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
