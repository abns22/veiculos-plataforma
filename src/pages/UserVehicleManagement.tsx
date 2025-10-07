import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Car, Plus, Edit, Trash2, Eye, MessageSquare } from 'lucide-react';
import { vehicleService } from '../services/api';
import { Vehicle } from '../types';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const UserVehicleManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // Buscar veículos do usuário
  const { data, isLoading, isFetching } = useQuery(
    ['user-vehicles', page, status],
    () => vehicleService.getUserVehicles({ page, per_page: 10, status }),
    {
      select: (response) => response.data,
      keepPreviousData: true,
    }
  );

  // Alternar status ativo/inativo
  const toggleStatusMutation = useMutation(
    ({ vehicleId, isActive }: { vehicleId: number; isActive: boolean }) => {
      const formData = new FormData();
      formData.append('is_active', String(isActive));
      return vehicleService.updateVehicle(vehicleId, formData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('user-vehicles');
        toast.success('Status do anúncio atualizado!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao atualizar status');
      }
    }
  );

  // Excluir veículo
  const deleteVehicleMutation = useMutation(
    (vehicleId: number) => vehicleService.deleteVehicle(vehicleId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('user-vehicles');
        toast.success('Anúncio excluído com sucesso!');
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.error || 'Erro ao excluir anúncio');
      }
    }
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const handleToggleStatus = (vehicleId: number, currentStatus: boolean) => {
    if (currentStatus) {
      if (!window.confirm('Tem certeza que deseja desativar este anúncio? Ele sairá da vitrine pública.')) {
        return;
      }
    }
    toggleStatusMutation.mutate({ vehicleId, isActive: !currentStatus });
  };

  const handleDelete = (vehicleId: number) => {
    if (window.confirm('Tem certeza que deseja excluir este anúncio? Esta ação não pode ser desfeita.')) {
      deleteVehicleMutation.mutate(vehicleId);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Meus Anúncios</h1>
        <button
          onClick={() => navigate('/vehicles/create')}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Criar Anúncio
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex space-x-2">
            <button
              onClick={() => setStatus('active')}
              className={`px-4 py-2 rounded-md ${status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'}`}
            >
              Anúncios Ativos
            </button>
            <button
              onClick={() => setStatus('inactive')}
              className={`px-4 py-2 rounded-md ${status === 'inactive' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'}`}
            >
              Anúncios Inativos
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <p>Carregando...</p>
          </div>
        ) : data?.vehicles?.length > 0 ? (
          <div className="space-y-4">
            {data.vehicles.map((vehicle: Vehicle) => (
              <div key={vehicle.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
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
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {vehicle.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {vehicle.year} • {vehicle.brand} {vehicle.model}
                  </p>
                  <p className="text-sm font-medium text-primary-600">
                    {formatPrice(vehicle.price)}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center text-sm text-gray-500" title="Visualizações">
                      <Eye className="h-4 w-4 mr-1" />
                      {vehicle.views_count || 0}
                    </div>
                    <div className="flex items-center text-sm text-gray-500" title="Contatos">
                      <MessageSquare className="h-4 w-4 mr-1 text-green-600" />
                      {vehicle.whatsapp_contact_count || 0}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleToggleStatus(vehicle.id, vehicle.is_active)}
                    className={`px-3 py-1 text-sm rounded-md ${vehicle.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    {vehicle.is_active ? 'Ativo' : 'Inativo'}
                  </button>
                  <button
                    onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                    title="Editar"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded-full"
                    title="Excluir"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}

            {data.pagination && data.pagination.total_pages > 1 && (
              <div className="flex justify-center mt-6">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    disabled={page === 1 || isFetching}
                    className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 disabled:opacity-50"
                  >
                    Anterior
                  </button>
                  <span className="px-4 py-2 rounded-md bg-primary-100 text-primary-700">
                    {page} de {data.pagination.total_pages}
                  </span>
                  <button
                    onClick={() => setPage(prev => prev + 1)}
                    disabled={page >= data.pagination.total_pages || isFetching}
                    className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 disabled:opacity-50"
                  >
                    Próxima
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Car className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              {status === 'active' ? 'Você não possui anúncios ativos' : 'Você não possui anúncios inativos'}
            </p>
            {status === 'inactive' ? (
              <button
                onClick={() => setStatus('active')}
                className="btn-secondary"
              >
                Ver Anúncios Ativos
              </button>
            ) : (
              <button
                onClick={() => navigate('/vehicles/create')}
                className="btn-primary"
              >
                Criar Meu Primeiro Anúncio
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserVehicleManagement;