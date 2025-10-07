import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { favoriteService } from '../services/api';
import toast from 'react-hot-toast';

interface FavoriteButtonProps {
  itemId: number;
  contentType: 'vehicle' | 'land' | 'real_estate';
  isFavorited?: boolean;
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  itemId,
  contentType,
  isFavorited = false,
  className = '',
  showText = false,
  size = 'md'
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const addToFavoritesMutation = useMutation(favoriteService.addToFavorites, {
    onSuccess: () => {
      toast.success('Adicionado aos favoritos!');
      queryClient.invalidateQueries(['favorites']);
      queryClient.invalidateQueries([contentType, itemId]);
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao adicionar aos favoritos';
      toast.error(message);
    }
  });

  const removeFromFavoritesMutation = useMutation(favoriteService.removeFromFavorites, {
    onSuccess: () => {
      toast.success('Removido dos favoritos!');
      queryClient.invalidateQueries(['favorites']);
      queryClient.invalidateQueries([contentType, itemId]);
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao remover dos favoritos';
      toast.error(message);
    }
  });

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error('Você precisa estar logado para favoritar itens');
      return;
    }

    setIsLoading(true);

    try {
      if (isFavorited) {
        await removeFromFavoritesMutation.mutateAsync({ id: itemId, content_type: contentType });
      } else {
        await addToFavoritesMutation.mutateAsync({ 
          content_id: itemId, 
          content_type: contentType 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-4 w-4';
      case 'lg':
        return 'h-6 w-6';
      default:
        return 'h-5 w-5';
    }
  };

  const getButtonSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs';
      case 'lg':
        return 'px-4 py-2 text-base';
      default:
        return 'px-3 py-1.5 text-sm';
    }
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isLoading || addToFavoritesMutation.isLoading || removeFromFavoritesMutation.isLoading}
      className={`
        inline-flex items-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
        ${isFavorited
          ? 'bg-red-50 text-red-600 hover:bg-red-100 focus:ring-red-500'
          : 'bg-gray-50 text-gray-600 hover:bg-gray-100 focus:ring-gray-500'
        }
        ${getButtonSizeClasses()}
        ${className}
      `}
    >
      <Heart 
        className={`${getSizeClasses()} mr-1 ${
          isFavorited ? 'fill-current' : ''
        }`} 
      />
      {showText && (
        <span>
          {isFavorited ? 'Favorito' : 'Favoritar'}
        </span>
      )}
    </button>
  );
};
