import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { Star, Flag, MoreVertical, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import { reviewService } from '../services/api';
import { Review, ReviewReport } from '../types';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface ReviewListProps {
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
  targetId: number;
  targetType: 'company' | 'user';
  showActions?: boolean;
}

export const ReviewList: React.FC<ReviewListProps> = ({
  reviews,
  averageRating,
  totalReviews,
  targetId,
  targetType,
  showActions = true
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showReportModal, setShowReportModal] = useState<Review | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');

  const reportReviewMutation = useMutation(
    ({ reviewId, reportData }: { reviewId: number; reportData: { reason: string; description?: string } }) =>
      reviewService.reportReview(reviewId, reportData),
    {
    onSuccess: () => {
      toast.success('Denúncia enviada com sucesso!');
      setShowReportModal(null);
      setReportReason('');
      setReportDescription('');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao enviar denúncia';
      toast.error(message);
    }
  });

  const requestRemovalMutation = useMutation(
    ({ reviewId, reason }: { reviewId: number; reason?: string }) =>
      reviewService.requestReviewRemoval(reviewId, reason),
    {
    onSuccess: () => {
      toast.success('Solicitação de remoção enviada para moderação!');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao solicitar remoção';
      toast.error(message);
    }
  });

  const handleReportReview = (review: Review) => {
    setShowReportModal(review);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reportReason) {
      toast.error('Por favor, selecione um motivo');
      return;
    }

    if (!showReportModal) return;

    try {
      await reportReviewMutation.mutateAsync({
        reviewId: showReportModal.id,
        reportData: {
          reason: reportReason,
          description: reportDescription.trim() || undefined
        }
      });
    } catch (error) {
      // Error já tratado no mutation
    }
  };

  const handleRequestRemoval = async (review: Review) => {
    try {
      await requestRemovalMutation.mutateAsync({
        reviewId: review.id,
        reason: 'Solicitação de remoção de avaliação'
      });
    } catch (error) {
      // Error já tratado no mutation
    }
  };

  const canRequestRemoval = (review: Review) => {
    if (!user) return false;
    
    // Se é empresa avaliada
    if (targetType === 'company' && review.reviewed_company_id === targetId) {
      return 'company_id' in user ? user.company_id === targetId : false;
    }
    
    // Se é usuário avaliado
    if (targetType === 'user' && review.reviewed_user_id === targetId) {
      return user.id === targetId;
    }
    
    return false;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 mb-4">
          <Star className="mx-auto h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Nenhuma avaliação ainda
        </h3>
        <p className="text-gray-600">
          Seja o primeiro a avaliar!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Resumo das avaliações */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex items-center mr-4">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-6 w-6 ${
                    i < Math.floor(averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {averageRating.toFixed(1)}
              </p>
              <p className="text-sm text-gray-600">
                Baseado em {totalReviews} avaliação{totalReviews !== 1 ? 'ões' : ''}
              </p>
            </div>
          </div>
          
          {/* Distribuição de estrelas */}
          <div className="text-right">
            <div className="space-y-1">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = reviews.filter(r => r.rating === stars).length;
                const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                
                return (
                  <div key={stars} className="flex items-center text-sm">
                    <span className="w-3 text-gray-600">{stars}</span>
                    <Star className="h-3 w-3 text-yellow-400 fill-current mx-1" />
                    <div className="w-20 bg-gray-200 rounded-full h-2 mx-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="w-8 text-gray-600">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Lista de avaliações */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                  <span className="text-gray-600 font-semibold">
                    {review.reviewer?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {review.reviewer?.name || 'Usuário Anônimo'}
                  </p>
                  <div className="flex items-center">
                    <div className="flex items-center mr-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Menu de ações */}
              {showActions && user && (
                <div className="relative">
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Título e comentário */}
            {review.title && (
              <h4 className="font-medium text-gray-900 mb-2">
                {review.title}
              </h4>
            )}
            
            <p className="text-gray-700 leading-relaxed mb-3">
              {review.comment}
            </p>

            {/* Badges */}
            <div className="flex items-center gap-2">
              {review.is_verified && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verificado
                </span>
              )}
              
              {review.moderation_status === 'pending' && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Pendente
                </span>
              )}
            </div>

            {/* Ações */}
            {showActions && user && (
              <div className="mt-4 pt-4 border-t border-gray-200 flex gap-2">
                <button
                  onClick={() => handleReportReview(review)}
                  className="flex items-center text-sm text-gray-600 hover:text-red-600 transition-colors"
                >
                  <Flag className="h-4 w-4 mr-1" />
                  Denunciar
                </button>
                
                {canRequestRemoval(review) && (
                  <button
                    onClick={() => handleRequestRemoval(review)}
                    className="flex items-center text-sm text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Solicitar Remoção
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal de denúncia */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Denunciar Avaliação
            </h3>
            
            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo da denúncia *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecione um motivo</option>
                  <option value="spam">Spam</option>
                  <option value="inappropriate">Conteúdo inadequado</option>
                  <option value="fake">Avaliação falsa</option>
                  <option value="other">Outro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição (opcional)
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Explique o motivo da denúncia..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowReportModal(null)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!reportReason || reportReviewMutation.isLoading}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {reportReviewMutation.isLoading ? 'Enviando...' : 'Enviar Denúncia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
