import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Heart, Trash2, Eye, MapPin, Calendar, Fuel, Gauge } from 'lucide-react';
import { favoriteService } from '../services/api';
import { Vehicle } from '../types';
import toast from 'react-hot-toast';

export const Favorites: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  // Buscar favoritos
  const { data: favoritesData, isLoading } = useQuery(
    ['favorites', page],
    () => favoriteService.getFavorites({ page, per_page: 12 }),
    {
      select: (response) => response.data,
    }
  );

  // Mutação para remover favorito
  const removeFavoriteMutation = useMutation(
    ({ id, content_type }: { id: number; content_type: string }) => 
      favoriteService.removeFromFavorites({ id, content_type: content_type as 'vehicle' | 'land' | 'real_estate' }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['favorites']);
        toast.success('Removido dos favoritos');
      },
      onError: () => {
        toast.error('Erro ao remover dos favoritos');
      }
    }
  );

  const handleRemoveFavorite = (vehicleId: number) => {
    if (window.confirm('Deseja remover este veículo dos favoritos?')) {
      removeFavoriteMutation.mutate({ id: vehicleId, content_type: 'vehicle' });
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Meus Favoritos
          </h1>
          <p className="text-gray-600 mt-2">
            Veículos que você salvou para consultar depois.
          </p>
        </div>

        {/* Estatísticas */}
        <div className="mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 text-red-600">
                <Heart className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Favoritos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {favoritesData?.pagination?.total || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Favoritos */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : favoritesData?.favorites?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoritesData.favorites.map((favorite: any) => {
                const vehicle = favorite.vehicle;
                return (
                  <div key={favorite.id} className="card hover:shadow-lg transition-shadow duration-300">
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
                      {vehicle.is_featured && (
                        <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                          Destaque
                        </div>
                      )}
                      <button
                        onClick={() => handleRemoveFavorite(vehicle.id)}
                        className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Remover dos favoritos"
                      >
                        <Heart className="h-4 w-4 fill-current text-red-500" />
                      </button>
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
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-primary-600">
                          {formatPrice(vehicle.price)}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Eye className="h-4 w-4 mr-1" />
                          {vehicle.views_count}
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <button
                          onClick={() => window.open(`/vehicles/${vehicle.id}`, '_blank')}
                          className="btn-primary flex-1 flex items-center justify-center"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalhes
                        </button>
                        <button
                          onClick={() => handleRemoveFavorite(vehicle.id)}
                          className="btn-secondary flex items-center justify-center px-3"
                          title="Remover dos favoritos"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Paginação */}
            {favoritesData.pagination && favoritesData.pagination.pages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="flex space-x-2">
                  {favoritesData.pagination.has_prev && (
                    <button
                      onClick={() => setPage(page - 1)}
                      className="btn-secondary"
                    >
                      Anterior
                    </button>
                  )}
                  <span className="px-4 py-2 text-gray-600">
                    Página {favoritesData.pagination.page} de {favoritesData.pagination.pages}
                  </span>
                  {favoritesData.pagination.has_next && (
                    <button
                      onClick={() => setPage(page + 1)}
                      className="btn-secondary"
                    >
                      Próxima
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum favorito ainda
            </h3>
            <p className="text-gray-500 mb-6">
              Comece a explorar veículos e adicione seus favoritos clicando no coração.
            </p>
            <button
              onClick={() => window.location.href = '/search'}
              className="btn-primary"
            >
              Buscar Veículos
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
