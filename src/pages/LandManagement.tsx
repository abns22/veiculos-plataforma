import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Edit, Trash2, Eye, MessageSquare, Search, Filter, SortAsc, SortDesc } from 'lucide-react';
import { landService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Land, LandFilters } from '../types';
import { getPropertyImageUrl } from '../utils/imageUtils';
import toast from 'react-hot-toast';

const LandManagement: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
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

  // Buscar terrenos da empresa
  const { data: landsData, isLoading } = useQuery(
    ['company-lands-management', user?.id, filters],
    () => landService.getCompanyLands(user?.id || 0, filters),
    {
      select: (response) => response?.data || { lands: [], pagination: {} },
      enabled: !!user?.id,
    }
  );

  // Mutação para deletar terreno
  const deleteLandMutation = useMutation(
    (id: number) => landService.deleteLand(id),
    {
      onSuccess: () => {
        toast.success('Terreno deletado com sucesso');
        queryClient.invalidateQueries(['company-lands-management']);
      },
      onError: () => {
        toast.error('Erro ao deletar terreno');
      }
    }
  );

  // Mutação para alternar status ativo/inativo
  const toggleStatusMutation = useMutation(
    ({ id, isActive }: { id: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', isActive.toString());
      return landService.updateLand(id, formData);
    },
    {
      onSuccess: () => {
        toast.success('Status do terreno atualizado');
        queryClient.invalidateQueries(['company-lands-management']);
      },
      onError: () => {
        toast.error('Erro ao atualizar status');
      }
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

  const handleDelete = (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar este terreno?')) {
      deleteLandMutation.mutate(id);
    }
  };

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    if (!currentStatus && !window.confirm('Tem certeza que deseja ativar este terreno?')) {
      return;
    }
    if (currentStatus && !window.confirm('Tem certeza que deseja desativar este terreno?')) {
      return;
    }
    toggleStatusMutation.mutate({ id, isActive: !currentStatus });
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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gerenciar Terrenos</h1>
              <p className="text-gray-600 mt-2">Gerencie seus anúncios de terrenos e lotes</p>
            </div>
            <button className="btn-primary flex items-center">
              <Plus className="h-5 w-5 mr-2" />
              Novo Terreno
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="card p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Busca */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Título, descrição..."
                  className="pl-10 input-field"
                />
              </div>
            </div>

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
              <select
                value={filters.has_water ? 'water' : filters.has_electricity ? 'electricity' : filters.has_sewage ? 'sewage' : filters.has_paving ? 'paving' : ''}
                onChange={(e) => {
                  const value = e.target.value;
                  handleFilterChange('has_water', value === 'water');
                  handleFilterChange('has_electricity', value === 'electricity');
                  handleFilterChange('has_sewage', value === 'sewage');
                  handleFilterChange('has_paving', value === 'paving');
                }}
                className="input-field"
              >
                <option value="">Todas</option>
                <option value="water">Com água</option>
                <option value="electricity">Com luz</option>
                <option value="sewage">Com esgoto</option>
                <option value="paving">Pavimentado</option>
              </select>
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
                <option value="created_at">Data de criação</option>
                <option value="price">Preço</option>
                <option value="area">Área</option>
                <option value="views">Visualizações</option>
              </select>
            </div>

            {/* Ordem */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordem
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleFilterChange('sort_order', 'asc')}
                  className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg border ${
                    filters.sort_order === 'asc'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <SortAsc className="h-4 w-4 mr-1" />
                  Crescente
                </button>
                <button
                  onClick={() => handleFilterChange('sort_order', 'desc')}
                  className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg border ${
                    filters.sort_order === 'desc'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <SortDesc className="h-4 w-4 mr-1" />
                  Decrescente
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de terrenos */}
        <div className="space-y-4">
          {lands.length === 0 ? (
            <div className="card p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum terreno encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                {filters.search || filters.zoning || filters.area_min || filters.price_min
                  ? 'Tente ajustar os filtros de busca'
                  : 'Comece criando seu primeiro anúncio de terreno'
                }
              </p>
              <button className="btn-primary">
                <Plus className="h-5 w-5 mr-2" />
                Novo Terreno
              </button>
            </div>
          ) : (
            lands.map((land) => (
              <div key={land.id} className="card p-6">
                <div className="flex items-start space-x-4">
                  {/* Imagem */}
                  <div className="flex-shrink-0">
                    <div className="w-32 h-24 bg-gray-200 rounded-lg overflow-hidden">
                      {land.images && land.images.length > 0 ? (
                        <img
                          src={getPropertyImageUrl(land.images[0])}
                          alt={land.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <span className="text-xs">Sem imagem</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Informações */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {land.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {land.zoning && (
                            <span className="capitalize">{getZoningLabel(land.zoning)}</span>
                          )}
                          {land.total_area_sqm && ` • ${formatArea(land.total_area_sqm)}`}
                          {land.front_m && land.back_m && ` • ${land.front_m}m x ${land.back_m}m`}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            {land.views_count || 0}
                          </div>
                          <div className="flex items-center">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            {land.whatsapp_contact_count || 0}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <span className="text-2xl font-bold text-primary-600">
                          {land.price_total && formatPrice(land.price_total)}
                        </span>
                        {land.price_per_sqm && (
                          <span className="text-sm text-gray-500">
                            {formatPrice(land.price_per_sqm)}/m²
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleToggleStatus(land.id, land.is_active)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            land.is_active
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {land.is_active ? 'Ativo' : 'Inativo'}
                        </button>
                        {land.is_featured && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                            Destaque
                          </span>
                        )}
                        {land.financing_available && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            Financiamento
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <button className="p-2 text-gray-400 hover:text-gray-600">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(land.id)}
                          className="p-2 text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Botão Ver mais */}
        {hasMore && (
          <div className="text-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="btn-secondary"
            >
              {isLoading ? 'Carregando...' : 'Ver mais'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandManagement;
