import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVIP } from '../contexts/VIPContext';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Car, 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Eye, 
  Star,
  Plus,
  Edit,
  Trash2,
  Square
} from 'lucide-react';
import { api, companyService, vehicleService, propertyService, landService } from '../services/api';
import { Vehicle, RealEstate, Land } from '../types';
import { getPropertyImageUrl, getVehicleImageUrl } from '../utils/imageUtils';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const { user, userType } = useAuth();
  const { highlightedAds } = useVIP();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [inactivePage, setInactivePage] = useState(1);
  const [inactiveList, setInactiveList] = useState<Vehicle[]>([]);
  const [inactivePropertiesPage, setInactivePropertiesPage] = useState(1);
  const [inactivePropertiesList, setInactivePropertiesList] = useState<RealEstate[]>([]);
  const [inactiveLandsPage, setInactiveLandsPage] = useState(1);
  const [inactiveLandsList, setInactiveLandsList] = useState<Land[]>([]);

  // Buscar dados do dashboard da empresa ou usuário
  const { data: dashboardData, isLoading, error: dashboardError } = useQuery(
    'dashboard',
    () => userType === 'company' ? companyService.getCompanyDashboard() : api.get('/users/dashboard'),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: !!user,
      retry: false, // Não tentar novamente em caso de erro 403
    }
  );

  // Obter ID da empresa do usuário logado como fallback
  const companyId = dashboardData?.company?.id || (user as any)?.company_id || (user as any)?.id;

  // Buscar veículos da empresa (todos)
  const { data: vehiclesData, isLoading: isLoadingVehicles, error: vehiclesError } = useQuery(
    ['company-vehicles-dashboard', companyId],
    () => companyService.getCompanyVehicles(companyId!, { per_page: 50 }),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: userType === 'company' && !!companyId,
      retry: false, // Não tentar novamente em caso de erro 403
    }
  );

  // Query alternativa para buscar veículos via endpoint geral
  const { data: allVehiclesData, isLoading: isLoadingAllVehicles } = useQuery(
    ['all-vehicles-dashboard', companyId],
    () => vehicleService.getVehicles({ company_id: companyId!, per_page: 50 }),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: userType === 'company' && !!companyId && !vehiclesData?.vehicles?.length,
      retry: false,
    }
  );

  // Usar dados da query principal ou da query alternativa
  const finalVehiclesData = vehiclesData?.vehicles?.length ? vehiclesData : allVehiclesData;
  
  // Filtrar veículos ativos para exibição
  const activeVehicles = finalVehiclesData?.vehicles?.filter((vehicle: Vehicle) => vehicle.is_active) || [];
  
  // Se não há veículos ativos, mostrar todos os veículos
  const vehiclesToShow = activeVehicles.length > 0 ? activeVehicles : (finalVehiclesData?.vehicles || []);
  
  // Separar veículos em destaque dos demais
  const featuredVehicles = vehiclesToShow.filter((vehicle: Vehicle) => vehicle.is_featured);
  const regularVehicles = vehiclesToShow.filter((vehicle: Vehicle) => !vehicle.is_featured);

  // Contar anúncios destacados usando o contexto VIP
  const getHighlightedAdsCount = () => {
    if (!highlightedAds || highlightedAds.length === 0) return 0;
    
    // Contar apenas anúncios ativos
    const activeHighlights = highlightedAds.filter(highlight => highlight.isActive);
    return activeHighlights.length;
  };

  const highlightedAdsCount = getHighlightedAdsCount();


  // Buscar veículos inativos da empresa
  const { data: inactiveVehiclesData } = useQuery(
    ['company-inactive-vehicles-dashboard', dashboardData?.company?.id, inactivePage],
    () => companyService.getCompanyVehicles(dashboardData!.company.id, { page: inactivePage, per_page: 10, status: 'inactive' }),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
      onSuccess: (data) => {
        if (inactivePage === 1) {
          setInactiveList(data.vehicles || []);
        } else {
          setInactiveList(prev => [...prev, ...(data.vehicles || [])]);
        }
      }
    }
  );

  // Buscar imóveis da empresa (ativos)
  const { data: propertiesData } = useQuery(
    ['company-properties-dashboard', dashboardData?.company?.id],
    () => propertyService.getCompanyProperties(dashboardData!.company.id, { per_page: 10, status: 'active' }),
    {
      select: (response) => response?.data || { properties: [], pagination: {} },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
    }
  );

  // Buscar terrenos da empresa (ativos)
  const { data: landsData } = useQuery(
    ['company-lands-dashboard', dashboardData?.company?.id],
    () => landService.getCompanyLands(dashboardData!.company.id, { per_page: 10, status: 'active' }),
    {
      select: (response) => response || { lands: [], pagination: {} },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
    }
  );

  // Buscar imóveis inativos da empresa
  const { data: inactivePropertiesData } = useQuery(
    ['company-inactive-properties-dashboard', dashboardData?.company?.id, inactivePropertiesPage],
    () => propertyService.getCompanyProperties(dashboardData!.company.id, { page: inactivePropertiesPage, per_page: 10, status: 'inactive' }),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
      onSuccess: (data) => {
        if (inactivePropertiesPage === 1) {
          setInactivePropertiesList(data.properties || []);
        } else {
          setInactivePropertiesList(prev => [...prev, ...(data.properties || [])]);
        }
      }
    }
  );

  // Buscar terrenos inativos da empresa
  const { data: inactiveLandsData } = useQuery(
    ['company-inactive-lands-dashboard', dashboardData?.company?.id, inactiveLandsPage],
    () => landService.getCompanyLands(dashboardData!.company.id, { page: inactiveLandsPage, per_page: 10, status: 'inactive' }),
    {
      select: (response) => response?.data || { vehicles: [], pagination: {} },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
      onSuccess: (data) => {
        if (inactiveLandsPage === 1) {
          setInactiveLandsList(data.lands || []);
        } else {
          setInactiveLandsList(prev => [...prev, ...(data.lands || [])]);
        }
      }
    }
  );

  // Buscar anúncios mais visualizados de todas as categorias
  const { data: mostViewedVehicles } = useQuery(
    'most-viewed-vehicles',
    () => vehicleService.getVehicles({ per_page: 10 }),
    {
      select: (response) => {
        const vehicles = response?.data?.vehicles || [];
        // Ordenar por visualizações no frontend
        return vehicles.sort((a: Vehicle, b: Vehicle) => (b.views_count || 0) - (a.views_count || 0));
      },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
    }
  );

  const { data: mostViewedProperties } = useQuery(
    'most-viewed-properties',
    () => propertyService.getProperties({ per_page: 10 }),
    {
      select: (response) => {
        const properties = response?.data?.properties || [];
        // Ordenar por visualizações no frontend
        return properties.sort((a: RealEstate, b: RealEstate) => (b.views_count || 0) - (a.views_count || 0));
      },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
    }
  );

  const { data: mostViewedLands } = useQuery(
    'most-viewed-lands',
    () => landService.getLands({ per_page: 10 }),
    {
      select: (response) => {
        const lands = response?.lands || [];
        // Ordenar por visualizações no frontend
        return lands.sort((a: Land, b: Land) => (b.views_count || 0) - (a.views_count || 0));
      },
      enabled: userType === 'company' && !!dashboardData?.company?.id,
    }
  );

  // Resetar paginação de inativos ao trocar de empresa
  useEffect(() => {
    setInactivePage(1);
    setInactiveList([]);
    setInactivePropertiesPage(1);
    setInactivePropertiesList([]);
    setInactiveLandsPage(1);
    setInactiveLandsList([]);
  }, [dashboardData?.company?.id]);

  // Alternar status ativo/inativo via FormData (compatível com backend)
  const toggleStatusMutation = useMutation(
    ({ vehicleId, isActive }: { vehicleId: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', String(isActive));
      return vehicleService.updateVehicle(vehicleId, formData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('company-vehicles-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        queryClient.invalidateQueries('company-inactive-vehicles-dashboard');
        toast.success('Status do anúncio atualizado!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao atualizar status');
      }
    }
  );

  // Alternar status de imóveis
  const togglePropertyStatusMutation = useMutation(
    ({ propertyId, isActive }: { propertyId: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', String(isActive));
      return propertyService.updateProperty(propertyId, formData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('company-properties-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        queryClient.invalidateQueries('company-inactive-properties-dashboard');
        toast.success('Status do imóvel atualizado!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao atualizar status');
      }
    }
  );

  // Alternar status de terrenos
  const toggleLandStatusMutation = useMutation(
    ({ landId, isActive }: { landId: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', String(isActive));
      return landService.updateLand(landId, formData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('company-lands-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        queryClient.invalidateQueries('company-inactive-lands-dashboard');
        toast.success('Status do terreno atualizado!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao atualizar status');
      }
    }
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  // Função para combinar e ordenar os anúncios mais visualizados
  const getMostViewedAds = () => {
    const allAds: Array<{ type: 'vehicle' | 'realEstate' | 'land', data: any, views: number }> = [];
    
    // Adicionar veículos
    if (mostViewedVehicles && mostViewedVehicles.length > 0) {
      mostViewedVehicles.forEach((vehicle: Vehicle) => {
        allAds.push({ 
          type: 'vehicle', 
          data: vehicle, 
          views: vehicle.views_count || 0
        });
      });
    }
    
    // Adicionar imóveis
    if (mostViewedProperties && mostViewedProperties.length > 0) {
      mostViewedProperties.forEach((property: RealEstate) => {
        allAds.push({ 
          type: 'realEstate', 
          data: property, 
          views: property.views_count || 0
        });
      });
    }
    
    // Adicionar terrenos
    if (mostViewedLands && mostViewedLands.length > 0) {
      mostViewedLands.forEach((land: Land) => {
        allAds.push({ 
          type: 'land', 
          data: land, 
          views: land.views_count || 0
        });
      });
    }
    
    // Ordenar por visualizações (mais visualizados primeiro) e limitar a 10 anúncios
    return allAds
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);
  };

  const handleToggleVehicleStatus = (vehicleId: number, currentStatus: boolean) => {
    if (!currentStatus && !window.confirm('Tem certeza que deseja ativar este veículo?')) {
      return;
    }
    if (currentStatus && !window.confirm('Tem certeza que deseja desativar este veículo?')) {
      return;
    }
    toggleStatusMutation.mutate({ vehicleId, isActive: !currentStatus });
  };

  const handleTogglePropertyStatus = (propertyId: number, currentStatus: boolean) => {
    if (!currentStatus && !window.confirm('Tem certeza que deseja ativar este imóvel?')) {
      return;
    }
    if (currentStatus && !window.confirm('Tem certeza que deseja desativar este imóvel?')) {
      return;
    }
    togglePropertyStatusMutation.mutate({ propertyId, isActive: !currentStatus });
  };

  const handleToggleLandStatus = (landId: number, currentStatus: boolean) => {
    if (!currentStatus && !window.confirm('Tem certeza que deseja ativar este terreno?')) {
      return;
    }
    if (currentStatus && !window.confirm('Tem certeza que deseja desativar este terreno?')) {
      return;
    }
    toggleLandStatusMutation.mutate({ landId, isActive: !currentStatus });
  };

  const handleDeleteLand = (landId: number) => {
    if (!window.confirm('Tem certeza que deseja deletar este terreno? Esta ação não pode ser desfeita.')) {
      return;
    }
    landService.deleteLand(landId)
      .then(() => {
        queryClient.invalidateQueries('company-lands-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        toast.success('Terreno deletado com sucesso!');
      })
      .catch((error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao deletar terreno');
      });
  };

  const handleDeleteProperty = (propertyId: number) => {
    if (!window.confirm('Tem certeza que deseja deletar este imóvel? Esta ação não pode ser desfeita.')) {
      return;
    }
    propertyService.deleteProperty(propertyId)
      .then(() => {
        queryClient.invalidateQueries('company-properties-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        toast.success('Imóvel deletado com sucesso!');
      })
      .catch((error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao deletar imóvel');
      });
  };

  const handleDeleteVehicle = (vehicleId: number) => {
    if (!window.confirm('Tem certeza que deseja deletar este veículo? Esta ação não pode ser desfeita.')) {
      return;
    }
    vehicleService.deleteVehicle(vehicleId)
      .then(() => {
        queryClient.invalidateQueries('company-vehicles-dashboard');
        queryClient.invalidateQueries('company-dashboard');
        toast.success('Veículo deletado com sucesso!');
      })
      .catch((error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao deletar veículo');
      });
  };

  if (userType !== 'company') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h2>
          <p className="text-gray-600">Esta página é apenas para empresas.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Bem-vindo, {user?.name}! Gerencie seus veículos e acompanhe suas vendas.
          </p>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <Car className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Veículos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData?.stats?.total_vehicles || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                <Star className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Em Destaque</p>
                <p className="text-2xl font-bold text-gray-900">
                  {highlightedAdsCount}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Contatos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData?.stats?.total_contacts || 0}
                </p>
              </div>
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Veículos Recentes */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Meus Veículos</h2>
              <div className="flex space-x-2">
                <button 
                  onClick={() => navigate(userType === 'company' ? '/vehicles' : '/user-vehicles')}
                  className="btn-secondary text-sm"
                >
                  Ver Todos
                </button>
                <button 
                  onClick={() => navigate('/vehicles/create')}
                  className="btn-primary flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </button>
              </div>
            </div>

            {vehiclesError ? (
              <div className="text-center py-8">
                <div className="text-red-500 mb-4">
                  <Car className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-red-600 font-medium">Erro ao carregar veículos</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {(vehiclesError as any)?.message || 'Tente recarregar a página'}
                  </p>
                </div>
                <button 
                  onClick={() => window.location.reload()}
                  className="btn-primary"
                >
                  Recarregar Página
                </button>
              </div>
            ) : (isLoadingVehicles || isLoadingAllVehicles) ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Carregando veículos...</p>
              </div>
            ) : vehiclesToShow.length > 0 ? (
              <div className="space-y-6">
                {/* Veículos em Destaque */}
                {featuredVehicles.length > 0 && (
                  <div>
                    <div className="flex items-center mb-4">
                      <Star className="h-5 w-5 text-yellow-500 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-900">Veículos em Destaque</h3>
                    </div>
                    <div className="space-y-3">
                      {featuredVehicles.map((vehicle: Vehicle) => (
                        <div key={`featured-${vehicle.id}`} className="flex items-center space-x-4 p-4 border-2 border-yellow-200 rounded-lg bg-yellow-50 hover:bg-yellow-100 transition-colors">
                          <div className="flex-shrink-0">
                            {vehicle.images && vehicle.images.length > 0 ? (
                              <img
                                src={vehicle.images[0]}
                                alt={vehicle.title}
                                className="w-20 h-20 object-cover rounded-lg"
                              />
                            ) : (
                              <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                                <Car className="h-8 w-8 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center mb-1">
                              <h3 className="text-base font-semibold text-gray-900 truncate">
                                {vehicle.title}
                              </h3>
                              <div className="ml-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                                <Star className="h-3 w-3 mr-1" />
                                Destaque
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              {vehicle.year} • {vehicle.brand} {vehicle.model}
                            </p>
                            <p className="text-lg font-bold text-primary-600">
                              {formatPrice(vehicle.price)}
                            </p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                              <Eye className="h-4 w-4 mr-1" />
                              {vehicle.views_count || 0}
                            </div>
                            <div className="flex items-center text-sm text-gray-500" title="Cliques no WhatsApp">
                              <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                              {vehicle.whatsapp_contact_count || 0}
                            </div>
                            <button
                              onClick={() => {
                                if (vehicle.is_active) {
                                  if (!window.confirm('Tem certeza que deseja desativar este anúncio? Ele sairá da vitrine pública e irá para a seção de inativos.')) {
                                    return;
                                  }
                                }
                                toggleStatusMutation.mutate({ vehicleId: vehicle.id, isActive: !vehicle.is_active });
                              }}
                              className={`px-3 py-1 text-xs rounded font-medium ${vehicle.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                              title={vehicle.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                            >
                              {vehicle.is_active ? 'Ativo' : 'Ativar'}
                            </button>
                            <button 
                              onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                              className="text-gray-400 hover:text-gray-600 p-1"
                              title="Editar"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteVehicle(vehicle.id)}
                              className="text-red-400 hover:text-red-600 p-1"
                              title="Deletar"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Outros Veículos */}
                {regularVehicles.length > 0 && (
                  <div>
                    {featuredVehicles.length > 0 && (
                      <div className="flex items-center mb-4">
                        <Car className="h-5 w-5 text-blue-500 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-900">Outros Veículos</h3>
                      </div>
                    )}
                    <div className="space-y-3">
                      {regularVehicles.map((vehicle: Vehicle) => {
                        // Verificar se o veículo está destacado
                        const isHighlighted = highlightedAds.some(highlight => 
                          highlight.adId === vehicle.id && 
                          highlight.adType === 'vehicle' && 
                          highlight.isActive
                        );
                        
                        return (
                        <div key={vehicle.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-shrink-0">
                      {vehicle.images && vehicle.images.length > 0 ? (
                        <img
                          src={vehicle.images[0]}
                          alt={vehicle.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Car className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {vehicle.title}
                      </h3>
                        {isHighlighted && (
                          <Star className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {vehicle.year} • {vehicle.brand} {vehicle.model}
                      </p>
                      <p className="text-sm font-medium text-primary-600">
                        {formatPrice(vehicle.price)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                        <Eye className="h-4 w-4 mr-1" />
                              {vehicle.views_count || 0}
                      </div>
                      <div className="flex items-center text-sm text-gray-500" title="Cliques no WhatsApp">
                        <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                        {vehicle.whatsapp_contact_count || 0}
                      </div>
                      <button
                        onClick={() => {
                          if (vehicle.is_active) {
                            if (!window.confirm('Tem certeza que deseja desativar este anúncio? Ele sairá da vitrine pública e irá para a seção de inativos.')) {
                              return;
                            }
                          }
                          toggleStatusMutation.mutate({ vehicleId: vehicle.id, isActive: !vehicle.is_active });
                        }}
                        className={`px-2 py-1 text-xs rounded ${vehicle.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        title={vehicle.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                      >
                              {vehicle.is_active ? 'Ativo' : 'Ativar'}
                      </button>
                      <button 
                        onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                              className="text-gray-400 hover:text-gray-600 p-1"
                              title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                        className="text-red-400 hover:text-red-600 p-1"
                        title="Deletar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Nenhum veículo ativo encontrado</p>
                <button 
                  onClick={() => navigate('/vehicles/create')}
                  className="btn-primary"
                >
                  Cadastrar Primeiro Veículo
                </button>
              </div>
            )}
          </div>

          {/* Contatos Recentes */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Contatos Recentes</h2>
              <button className="btn-secondary">Ver Todos</button>
            </div>

            {dashboardData?.recent_contacts?.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recent_contacts.map((contact: any) => (
                  <div key={contact.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900">
                        {contact.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {contact.email}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {contact.message || 'Interesse no veículo'}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        contact.status === 'new' ? 'bg-yellow-100 text-yellow-800' :
                        contact.status === 'contacted' ? 'bg-blue-100 text-blue-800' :
                        contact.status === 'converted' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {contact.status === 'new' ? 'Novo' :
                         contact.status === 'contacted' ? 'Contatado' :
                         contact.status === 'converted' ? 'Convertido' :
                         'Perdido'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum contato recebido</p>
              </div>
            )}
          </div>
        </div>

        {/* Seções de Imóveis e Terrenos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Meus Imóveis */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Meus Imóveis</h2>
              <div className="flex space-x-2">
                <button 
                  onClick={() => navigate('/properties/management')}
                  className="btn-secondary text-sm"
                >
                  Gerenciar
                </button>
                <button 
                  onClick={() => navigate('/real-estates/create')}
                  className="btn-primary flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </button>
              </div>
            </div>

            {propertiesData?.properties?.length > 0 ? (
              <div className="space-y-4">
                {propertiesData.properties.map((property: RealEstate) => {
                  // Verificar se o imóvel está destacado
                  const isHighlighted = highlightedAds.some(highlight => 
                    highlight.adId === property.id && 
                    highlight.adType === 'real_estate' && 
                    highlight.isActive
                  );
                  
                  return (
                  <div key={property.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0">
                      {property.images && property.images.length > 0 ? (
                        <img
                          src={getPropertyImageUrl(property.images[0])}
                          alt={property.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Square className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {property.title}
                      </h3>
                        {isHighlighted && (
                          <Star className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {property.property_type && property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1)}
                        {property.bedrooms && ` • ${property.bedrooms} quartos`}
                        {property.built_area_sqm && ` • ${property.built_area_sqm.toLocaleString('pt-BR')} m²`}
                      </p>
                      <p className="text-sm font-medium text-primary-600">
                        {property.price_total && formatPrice(property.price_total)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                        <Eye className="h-4 w-4 mr-1" />
                        {property.views_count}
                      </div>
                      <div className="flex items-center text-sm text-gray-500" title="Cliques no WhatsApp">
                        <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                        {property.whatsapp_contact_count || 0}
                      </div>
                      <button
                        onClick={() => handleTogglePropertyStatus(property.id, property.is_active)}
                        className={`px-2 py-1 text-xs rounded ${property.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        title={property.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                      >
                        {property.is_active ? 'Anúncio ativo' : 'Ativar anúncio'}
                      </button>
                      <button 
                        onClick={() => navigate(`/properties/${property.id}/edit`)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProperty(property.id)}
                        className="text-red-400 hover:text-red-600 p-1"
                        title="Deletar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Square className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Nenhum imóvel cadastrado</p>
                <button className="btn-primary">
                  Cadastrar Primeiro Imóvel
                </button>
              </div>
            )}
          </div>

          {/* Meus Terrenos */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Meus Terrenos</h2>
              <div className="flex space-x-2">
                <button 
                  onClick={() => navigate('/lands/management')}
                  className="btn-secondary text-sm"
                >
                  Gerenciar
                </button>
                <button 
                  onClick={() => navigate('/lands/create')}
                  className="btn-primary flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </button>
              </div>
            </div>

            {landsData?.lands?.length > 0 ? (
              <div className="space-y-4">
                {landsData.lands.map((land: Land) => {
                  // Verificar se o terreno está destacado
                  const isHighlighted = highlightedAds.some(highlight => 
                    highlight.adId === land.id && 
                    highlight.adType === 'land' && 
                    highlight.isActive
                  );
                  
                  return (
                  <div key={land.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0">
                      {land.images && land.images.length > 0 ? (
                        <img
                          src={getPropertyImageUrl(land.images[0])}
                          alt={land.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Square className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-1">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {land.title}
                      </h3>
                        {isHighlighted && (
                          <Star className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {land.zoning && land.zoning.charAt(0).toUpperCase() + land.zoning.slice(1)}
                        {land.total_area_sqm && ` • ${land.total_area_sqm.toLocaleString('pt-BR')} m²`}
                        {land.front_m && land.back_m && ` • ${land.front_m}m x ${land.back_m}m`}
                      </p>
                      <p className="text-sm font-medium text-primary-600">
                        {land.price_total && formatPrice(land.price_total)}
                        {land.price_per_sqm && ` (${formatPrice(land.price_per_sqm)}/m²)`}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                        <Eye className="h-4 w-4 mr-1" />
                        {land.views_count}
                      </div>
                      <div className="flex items-center text-sm text-gray-500" title="Cliques no WhatsApp">
                        <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                        {land.whatsapp_contact_count || 0}
                      </div>
                      <button
                        onClick={() => handleToggleLandStatus(land.id, land.is_active)}
                        className={`px-2 py-1 text-xs rounded ${land.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        title={land.is_active ? 'Clique para desativar' : 'Clique para ativar'}
                      >
                        {land.is_active ? 'Anúncio ativo' : 'Ativar anúncio'}
                      </button>
                      <button 
                        onClick={() => navigate(`/lands/${land.id}/edit`)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteLand(land.id)}
                        className="text-red-400 hover:text-red-600 p-1"
                        title="Deletar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Square className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Nenhum terreno cadastrado</p>
                <button className="btn-primary">
                  Cadastrar Primeiro Terreno
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Anúncios Mais Visualizados */}
        {getMostViewedAds().length > 0 && (
          <div className="mt-8">
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-6">10 Anúncios Mais Visualizados</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {getMostViewedAds().map((ad, index) => {
                  const isVehicle = ad.type === 'vehicle';
                  const isRealEstate = ad.type === 'realEstate';
                  const isLand = ad.type === 'land';
                  
                  // Verificar se o anúncio está destacado
                  const adType = isVehicle ? 'vehicle' : isRealEstate ? 'real_estate' : 'land';
                  const isHighlighted = highlightedAds.some(highlight => 
                    highlight.adId === ad.data.id && 
                    highlight.adType === adType && 
                    highlight.isActive
                  );
                  
                  const linkTo = isVehicle ? `/vehicles/${ad.data.id}` : 
                                isRealEstate ? `/real-estate/${ad.data.id}` : 
                                `/land/${ad.data.id}`;
                  
                  return (
                    <a
                      key={`${ad.type}-${ad.data.id}`}
                      href={linkTo}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                    >
                      <div className="flex flex-col space-y-3">
                      <div className="flex-shrink-0">
                          {ad.data.images && ad.data.images.length > 0 ? (
                            <img
                              src={isVehicle ? getVehicleImageUrl(ad.data.images[0]) : getPropertyImageUrl(ad.data.images[0])}
                              alt={ad.data.title}
                              className="w-full h-32 object-cover rounded-lg"
                          />
                        ) : (
                            <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                              {isVehicle ? <Car className="h-8 w-8 text-gray-400" /> :
                               isRealEstate ? <Square className="h-8 w-8 text-gray-400" /> :
                               <Square className="h-8 w-8 text-gray-400" />}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-1">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                isVehicle ? 'bg-blue-100 text-blue-800' :
                                isRealEstate ? 'bg-green-100 text-green-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {isVehicle ? 'Veículo' : isRealEstate ? 'Imóvel' : 'Terreno'}
                              </span>
                              {isHighlighted && (
                                <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                  <Star className="w-3 h-3 mr-1" />
                                  Destaque
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-500">#{index + 1}</span>
                          </div>
                          <h3 className="text-sm font-medium text-gray-900 truncate mb-1">
                            {ad.data.title}
                        </h3>
                          <p className="text-sm text-gray-500 mb-2">
                            {isVehicle ? formatPrice(ad.data.price) : 
                             isRealEstate ? formatPrice(ad.data.price_total) : 
                             formatPrice(ad.data.price_total)}
                          </p>
                          <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center" title="Visualizações">
                            <Eye className="h-4 w-4 mr-1" />
                              {ad.views}
                          </div>
                          <div className="flex items-center" title="Cliques no WhatsApp">
                            <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                              {ad.data.whatsapp_contact_count || 0}
                          </div>
                        </div>
                      </div>
                    </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Veículos Inativos */}
        {inactiveList.length > 0 && (
          <div className="mt-8">
            <div className="card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Anúncios Desativados</h2>
                <button 
                  onClick={() => navigate('/vehicles')}
                  className="btn-secondary text-sm"
                >
                  Gerenciar Todos
                </button>
              </div>
              <div className="space-y-4">
                {inactiveList.map((vehicle: Vehicle) => (
                  <div key={vehicle.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="flex-shrink-0">
                      {vehicle.images && vehicle.images.length > 0 ? (
                        <img
                          src={vehicle.images[0]}
                          alt={vehicle.title}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <Car className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{vehicle.title}</h3>
                      <p className="text-sm text-gray-500">{vehicle.year} • {vehicle.brand} {vehicle.model}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => toggleStatusMutation.mutate({ vehicleId: vehicle.id, isActive: true })}
                        className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
                        title="Ativar anúncio"
                      >
                        Ativar anúncio
                      </button>
                      <button 
                        onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                        className="text-red-400 hover:text-red-600 p-1"
                        title="Deletar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                        <Eye className="h-4 w-4 mr-1" />
                        {vehicle.views_count}
                      </div>
                      <div className="flex items-center text-sm text-gray-500" title="Cliques no WhatsApp">
                        <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                        {vehicle.whatsapp_contact_count || 0}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {inactiveVehiclesData?.pagination?.has_next && (
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setInactivePage(p => p + 1)}
                    className="btn-secondary"
                  >
                    Ver mais
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
