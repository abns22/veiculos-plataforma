import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Shield, Star, Flag, AlertTriangle, CheckCircle, XCircle, 
  Eye, MessageCircle, Clock, User, Building, Filter,
  ChevronDown, ChevronUp
} from 'lucide-react';
import { reviewService } from '../services/api';
import { Review, ReviewReport } from '../types';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const AdminModeration: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState<'reviews' | 'reports'>('reviews');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [expandedReview, setExpandedReview] = useState<number | null>(null);

  // Buscar avaliações para moderação
  const { data: moderationData, isLoading, error } = useQuery(
    ['moderation', statusFilter],
    () => reviewService.getModerationQueue({ 
      page: 1, 
      per_page: 50,
      status: statusFilter || undefined 
    }),
    {
      select: (response) => response,
    }
  );

  // Mutations para moderação
  const moderateReviewMutation = useMutation(
    ({ reviewId, moderationData }: { reviewId: number; moderationData: { action: 'approve' | 'reject' | 'delete'; reason?: string } }) =>
      reviewService.moderateReview(reviewId, moderationData),
    {
    onSuccess: () => {
      toast.success('Ação executada com sucesso!');
      queryClient.invalidateQueries(['moderation']);
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erro ao executar ação';
      toast.error(message);
    }
  });

  const handleModerateReview = async (reviewId: number, action: 'approve' | 'reject' | 'delete', reason?: string) => {
    try {
      await moderateReviewMutation.mutateAsync({
        reviewId,
        moderationData: { action, reason }
      });
    } catch (error) {
      // Error já tratado no mutation
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      'pending': { 
        bg: 'bg-yellow-100', 
        text: 'text-yellow-800', 
        icon: Clock,
        label: 'Pendente'
      },
      'approved': { 
        bg: 'bg-green-100', 
        text: 'text-green-800', 
        icon: CheckCircle,
        label: 'Aprovado'
      },
      'rejected': { 
        bg: 'bg-red-100', 
        text: 'text-red-800', 
        icon: XCircle,
        label: 'Rejeitado'
      },
      'reported': { 
        bg: 'bg-orange-100', 
        text: 'text-orange-800', 
        icon: Flag,
        label: 'Denunciado'
      }
    };

    const badge = badges[status as keyof typeof badges] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.label}
      </span>
    );
  };

  const getReasonLabel = (reason: string) => {
    const reasons = {
      'spam': 'Spam',
      'inappropriate': 'Conteúdo inadequado',
      'fake': 'Avaliação falsa',
      'other': 'Outro',
      'removal_request': 'Solicitação de remoção'
    };
    return reasons[reason as keyof typeof reasons] || reason;
  };

  if (!user || !('is_admin' in user) || !user.is_admin || user.email !== 'alfredo_gi@hotmail.com') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <Shield className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h2>
            <p className="text-gray-600">
              Você não tem permissão para acessar esta área.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Erro ao carregar dados</h2>
            <p className="text-gray-600 mb-4">Não foi possível carregar as avaliações para moderação.</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  const reviews: Review[] = moderationData?.reviews || [];
  const reports: ReviewReport[] = moderationData?.reports || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Shield className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Painel de Moderação</h1>
          </div>
          <p className="text-gray-600">
            Gerencie avaliações e denúncias da plataforma.
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setSelectedTab('reviews')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'reviews'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Avaliações ({reviews.length})
              </button>
              <button
                onClick={() => setSelectedTab('reports')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === 'reports'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Denúncias ({reports.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Filtros */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Todos os status</option>
                <option value="pending">Pendente</option>
                <option value="approved">Aprovado</option>
                <option value="rejected">Rejeitado</option>
                <option value="reported">Denunciado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Conteúdo das Tabs */}
        {selectedTab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-12">
                <Star className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma avaliação pendente
                </h3>
                <p className="text-gray-600">
                  Todas as avaliações estão moderadas.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-start justify-between mb-4">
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
                    
                    <div className="flex items-center gap-2">
                      {getStatusBadge(review.moderation_status)}
                      <button
                        onClick={() => setExpandedReview(expandedReview === review.id ? null : review.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        {expandedReview === review.id ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Conteúdo da avaliação */}
                  <div className="mb-4">
                    {review.title && (
                      <h4 className="font-medium text-gray-900 mb-2">
                        {review.title}
                      </h4>
                    )}
                    <p className="text-gray-700 leading-relaxed">
                      {review.comment}
                    </p>
                  </div>

                  {/* Informações adicionais */}
                  <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      <span>
                        Avaliando: {review.reviewed_company?.name || review.reviewed_user?.name || 'Desconhecido'}
                      </span>
                    </div>
                    {review.report_count > 0 && (
                      <div className="flex items-center">
                        <Flag className="h-4 w-4 mr-1" />
                        <span>{review.report_count} denúncia(s)</span>
                      </div>
                    )}
                  </div>

                  {/* Detalhes expandidos */}
                  {expandedReview === review.id && (
                    <div className="border-t border-gray-200 pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Informações da Avaliação</h5>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p><strong>ID:</strong> #{review.id}</p>
                            <p><strong>Verificada:</strong> {review.is_verified ? 'Sim' : 'Não'}</p>
                            <p><strong>Pública:</strong> {review.is_public ? 'Sim' : 'Não'}</p>
                            <p><strong>Criada em:</strong> {formatDate(review.created_at)}</p>
                            {review.moderation_reason && (
                              <p><strong>Motivo:</strong> {review.moderation_reason}</p>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Avaliado</h5>
                          <div className="flex items-center">
                            {review.reviewed_company ? (
                              <>
                                <Building className="h-5 w-5 text-gray-400 mr-2" />
                                <div>
                                  <p className="font-medium">{review.reviewed_company.name}</p>
                                  <p className="text-sm text-gray-600">
                                    {review.reviewed_company.email}
                                  </p>
                                </div>
                              </>
                            ) : review.reviewed_user ? (
                              <>
                                <User className="h-5 w-5 text-gray-400 mr-2" />
                                <div>
                                  <p className="font-medium">{review.reviewed_user.name}</p>
                                  <p className="text-sm text-gray-600">
                                    {review.reviewed_user.email}
                                  </p>
                                </div>
                              </>
                            ) : (
                              <span className="text-gray-500">Usuário não encontrado</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Ações de moderação */}
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleModerateReview(review.id, 'approve')}
                      disabled={moderateReviewMutation.isLoading}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Aprovar
                    </button>
                    
                    <button
                      onClick={() => {
                        const reason = prompt('Motivo da rejeição:');
                        if (reason) {
                          handleModerateReview(review.id, 'reject', reason);
                        }
                      }}
                      disabled={moderateReviewMutation.isLoading}
                      className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Rejeitar
                    </button>
                    
                    <button
                      onClick={() => {
                        const reason = prompt('Motivo da remoção:');
                        if (reason) {
                          handleModerateReview(review.id, 'delete', reason);
                        }
                      }}
                      disabled={moderateReviewMutation.isLoading}
                      className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Remover
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {selectedTab === 'reports' && (
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="text-center py-12">
                <Flag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma denúncia pendente
                </h3>
                <p className="text-gray-600">
                  Todas as denúncias foram analisadas.
                </p>
              </div>
            ) : (
              reports.map((report) => (
                <div key={report.id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                        <span className="text-gray-600 font-semibold">
                          {report.reporter?.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {report.reporter?.name || 'Usuário Anônimo'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(report.created_at)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getStatusBadge(report.status)}
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-gray-900">
                        Motivo:
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {getReasonLabel(report.reason)}
                      </span>
                    </div>
                    
                    {report.description && (
                      <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-700">
                          {report.description}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Avaliação denunciada */}
                  {report.review && (
                    <div className="border border-gray-200 rounded-lg p-4 mb-4">
                      <h5 className="font-medium text-gray-900 mb-2">Avaliação Denunciada</h5>
                      <div className="flex items-center mb-2">
                        <div className="flex items-center mr-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < report.review!.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          por {report.review.reviewer?.name || 'Usuário Anônimo'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">
                        {report.review.comment}
                      </p>
                    </div>
                  )}

                  {/* Ações de moderação */}
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => {
                        // Implementar aprovação da denúncia
                        toast.success('Denúncia aprovada');
                      }}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Aprovar Denúncia
                    </button>
                    
                    <button
                      onClick={() => {
                        // Implementar rejeição da denúncia
                        toast.success('Denúncia rejeitada');
                      }}
                      className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Rejeitar Denúncia
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
