import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Star,
  MoreVertical,
  Car,
  Calendar,
  DollarSign,
  MapPin,
  CheckCircle,
  XCircle,
  MessageSquare
} from 'lucide-react';
import { companyService, vehicleService } from '../services/api';
import { Vehicle, Company } from '../types';
import toast from 'react-hot-toast';

interface VehicleFilters {
  search: string;
  status: 'all' | 'active' | 'inactive';
  featured: 'all' | 'featured' | 'not_featured';
  sort_by: 'created_at' | 'price' | 'year' | 'views' | 'whatsapp';
  sort_order: 'asc' | 'desc';
  has_whatsapp: 'all' | 'with' | 'without';
}

export const VehicleManagement: React.FC = () => {
  const { user, userType } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState<VehicleFilters>({
    search: '',
    status: 'all',
    featured: 'all',
    sort_by: 'created_at',
    sort_order: 'desc',
    has_whatsapp: 'all'
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedVehicles, setSelectedVehicles] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [aggregatedList, setAggregatedList] = useState<Vehicle[]>([]);

  // Buscar veículos da empresa (endpoint específico da empresa)
  const { data: vehiclesData, isLoading } = useQuery(
    ['company-vehicles-management', (user as Company | null)?.id, filters, page],
    () => companyService.getCompanyVehicles((user as Company).id, {
      page,
      per_page: 20,
      status: filters.status === 'all' ? 'all' : filters.status,
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
      has_whatsapp: filters.has_whatsapp
    }),
    {
      select: (response) => response.data,
      enabled: userType === 'company' && !!(user as Company | null)?.id,
      onSuccess: (data: any) => {
        if (page === 1) {
          setAggregatedList(data.vehicles || []);
        } else {
          setAggregatedList(prev => [...prev, ...(data.vehicles || [])]);
        }
      }
    }
  );

  // Reset paginação ao mudar filtros ou empresa
  useEffect(() => {
    setPage(1);
    setAggregatedList([]);
  }, [filters, userType, (user as Company | null)?.id]);

  // Mutação para deletar veículo
  const deleteVehicleMutation = useMutation(
    (vehicleId: number) => vehicleService.deleteVehicle(vehicleId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('company-vehicles-management');
        queryClient.invalidateQueries('company-vehicles-dashboard');
        toast.success('Veículo excluído com sucesso!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao excluir veículo');
      }
    }
  );

  // Mutação para alternar status (enviar como FormData compatível com backend)
  const toggleStatusMutation = useMutation(
    ({ vehicleId, isActive }: { vehicleId: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', String(isActive));
      return vehicleService.updateVehicle(vehicleId, formData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('company-vehicles-management');
        queryClient.invalidateQueries('company-vehicles-dashboard');
        toast.success('Status atualizado com sucesso!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao atualizar status');
      }
    }
  );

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

  const handleFilterChange = (key: keyof VehicleFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // A busca já é feita automaticamente pelo useQuery
  };

  const handleDeleteVehicle = (vehicleId: number) => {
    if (window.confirm('Tem certeza que deseja excluir este veículo? Esta ação não pode ser desfeita.')) {
      deleteVehicleMutation.mutate(vehicleId);
    }
  };

  const handleToggleStatus = (vehicleId: number, currentStatus: boolean) => {
    if (currentStatus) {
      if (!window.confirm('Tem certeza que deseja desativar este anúncio? Ele sairá da vitrine pública e ficará visível apenas na seção de inativos.')) {
        return;
      }
    }
    toggleStatusMutation.mutate({
      vehicleId,
      isActive: !currentStatus
    });
  };

  const handleSelectVehicle = (vehicleId: number) => {
    setSelectedVehicles(prev => 
      prev.includes(vehicleId) 
        ? prev.filter(id => id !== vehicleId)
        : [...prev, vehicleId]
    );
  };

  const handleSelectAll = () => {
    if (selectedVehicles.length === vehiclesData?.vehicles?.length) {
      setSelectedVehicles([]);
    } else {
      setSelectedVehicles(vehiclesData?.vehicles?.map((v: Vehicle) => v.id) || []);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const filteredVehicles = (aggregatedList || []).filter((vehicle: Vehicle) => {
    if (filters.search && !vehicle.title.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.status === 'active' && !vehicle.is_active) return false;
    if (filters.status === 'inactive' && vehicle.is_active) return false;
    if (filters.featured === 'featured' && !vehicle.is_featured) return false;
    if (filters.featured === 'not_featured' && vehicle.is_featured) return false;
    return true;
  }) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            ← Voltar ao Dashboard
          </button>
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Gerenciar Veículos
              </h1>
              <p className="text-gray-600">
                Gerencie todos os seus veículos em um só lugar
              </p>
            </div>
            
            <button
              onClick={() => navigate('/vehicles/create')}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Novo Veículo
            </button>
          </div>
        </div>

        {/* Filtros e Busca */}
        <div className="card p-6 mb-6">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Buscar veículos..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="btn-secondary px-6"
              >
                <Filter className="h-5 w-5 mr-2" />
                Filtros
              </button>
            </div>
          </form>

          {/* Filtros Avançados */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="input"
                >
                  <option value="all">Todos</option>
                  <option value="active">Ativos</option>
                  <option value="inactive">Inativos</option>
                </select>
              </div>

              {/* Destaque */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destaque
                </label>
                <select
                  value={filters.featured}
                  onChange={(e) => handleFilterChange('featured', e.target.value)}
                  className="input"
                >
                  <option value="all">Todos</option>
                  <option value="featured">Em destaque</option>
                  <option value="not_featured">Sem destaque</option>
                </select>
              </div>

              {/* Ordenação */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ordenar por
                </label>
                <select
                  value={filters.sort_by}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  className="input"
                >
                  <option value="created_at">Data de criação</option>
                  <option value="price">Preço</option>
                  <option value="year">Ano</option>
                  <option value="views">Visualizações</option>
                  <option value="whatsapp">Cliques no WhatsApp</option>
                </select>
              </div>

              {/* Ordem */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ordem
                </label>
                <select
                  value={filters.sort_order}
                  onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                  className="input"
                >
                  <option value="desc">Decrescente</option>
                  <option value="asc">Crescente</option>
                </select>
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  WhatsApp
                </label>
                <select
                  value={filters.has_whatsapp}
                  onChange={(e) => handleFilterChange('has_whatsapp', e.target.value)}
                  className="input"
                >
                  <option value="all">Todos</option>
                  <option value="with">Com cliques</option>
                  <option value="without">Sem cliques</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <Car className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {vehiclesData?.vehicles?.length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ativos</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {vehiclesData?.vehicles?.filter((v: Vehicle) => v.is_active).length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <Star className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Em Destaque</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {vehiclesData?.vehicles?.filter((v: Vehicle) => v.is_featured).length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100">
                <Eye className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Visualizações</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {vehiclesData?.vehicles?.reduce((sum: number, v: Vehicle) => sum + v.views_count, 0) || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Veículos (vertical) */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                Veículos ({filteredVehicles.length})
              </h3>
              {selectedVehicles.length > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {selectedVehicles.length} selecionados
                  </span>
                  <button className="btn-secondary text-sm">
                    Ações em lote
                  </button>
                </div>
              )}
            </div>
          </div>

          {isLoading && page === 1 ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Carregando veículos...</p>
            </div>
          ) : filteredVehicles.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {filteredVehicles.map((vehicle: Vehicle) => (
                <div key={vehicle.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={selectedVehicles.includes(vehicle.id)}
                    onChange={() => handleSelectVehicle(vehicle.id)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <div className="flex-shrink-0 h-16 w-16">
                    {vehicle.images && vehicle.images.length > 0 ? (
                      <img
                        className="h-16 w-16 rounded-lg object-cover"
                        src={vehicle.images[0]}
                        alt={vehicle.title}
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                        <Car className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {vehicle.title}
                      </h4>
                      {vehicle.is_featured && (
                        <span className="inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Destaque
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {vehicle.brand} {vehicle.model} • {vehicle.year}
                    </div>
                    <div className="text-sm text-primary-600 font-medium">
                      {formatPrice(vehicle.price)}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-4">
                      <span className="flex items-center" title="Visualizações">
                        <Eye className="h-3.5 w-3.5 mr-1" />
                        {vehicle.views_count}
                      </span>
                      <span className="flex items-center" title="Cliques no WhatsApp">
                        <MessageSquare className="h-3.5 w-3.5 mr-1 text-green-600" />
                        {vehicle.whatsapp_contact_count || 0}
                      </span>
                      <span>
                        Criado em {formatDate(vehicle.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Visualizar"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                      className="btn-secondary px-3 py-1 text-xs"
                      title="Editar"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggleStatus(vehicle.id, vehicle.is_active)}
                      className={`px-3 py-1 text-xs rounded ${vehicle.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                      title={vehicle.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                    >
                      {vehicle.is_active ? 'Anúncio ativo' : 'Ativar anúncio'}
                    </button>
                    <button
                      onClick={() => handleDeleteVehicle(vehicle.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {vehiclesData?.pagination?.has_next && (
                <div className="px-6 py-4 text-center">
                  <button
                    onClick={() => setPage(p => p + 1)}
                    className="btn-secondary"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Carregando...' : 'Ver mais'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center">
              <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum veículo encontrado</h3>
              <p className="text-gray-600 mb-4">
                {filters.search || filters.status !== 'all' || filters.featured !== 'all' ? 'Tente ajustar os filtros de busca' : 'Comece criando seu primeiro veículo'}
              </p>
              <button onClick={() => navigate('/vehicles/create')} className="btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Veículo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleManagement;
