import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { AlertTriangle, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { reportService } from '../services/api';
import { Report, ReportStatus, ContentType } from '../types';
import toast from 'react-hot-toast';

interface ReportsListProps {
  onViewReport: (report: Report) => void;
}

const ReportsList: React.FC<ReportsListProps> = ({ onViewReport }) => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>('all');

  // Buscar todas as denúncias
  const { data: reports, isLoading } = useQuery(
    ['reports', filter],
    () => reportService.getReports(filter !== 'all' ? { status: filter } : {}),
    {
      refetchInterval: 30000, // Atualizar a cada 30 segundos
    }
  );

  // Mutação para atualizar o status de uma denúncia
  const updateStatusMutation = useMutation(
    ({ id, status }: { id: number; status: string }) => 
      reportService.updateReportStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['reports']);
        toast.success('Status da denúncia atualizado com sucesso');
      },
      onError: () => {
        toast.error('Erro ao atualizar o status da denúncia');
      }
    }
  );

  const handleUpdateStatus = (reportId: number, status: ReportStatus) => {
    updateStatusMutation.mutate({ id: reportId, status });
  };

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.PENDING:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" /> Pendente</span>;
      case ReportStatus.UNDER_REVIEW:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><Eye className="w-3 h-3 mr-1" /> Em análise</span>;
      case ReportStatus.RESOLVED:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Resolvido</span>;
      case ReportStatus.DISMISSED:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"><XCircle className="w-3 h-3 mr-1" /> Descartado</span>;
      default:
        return null;
    }
  };

  const getContentTypeName = (contentType: ContentType) => {
    switch (contentType) {
      case ContentType.Vehicle:
        return 'Veículo';
      case ContentType.RealEstate:
        return 'Imóvel';
      case ContentType.Land:
        return 'Terreno';
      default:
        return 'Desconhecido';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Denúncias</h3>
        <div className="flex space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm"
          >
            <option value="all">Todos os status</option>
            <option value={ReportStatus.PENDING}>Pendentes</option>
            <option value={ReportStatus.UNDER_REVIEW}>Em análise</option>
            <option value={ReportStatus.RESOLVED}>Resolvidos</option>
            <option value={ReportStatus.DISMISSED}>Descartados</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        {reports && reports.length > 0 ? (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Conteúdo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuário
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reports.map((report: Report) => (
                <tr key={report.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    #{report.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getContentTypeName(report.content_type)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ID: {report.content_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {report.user?.name || `Usuário #${report.user_id}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(report.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(report.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onViewReport(report)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {report.status === ReportStatus.PENDING && (
                        <button
                          onClick={() => handleUpdateStatus(report.id, ReportStatus.UNDER_REVIEW)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Marcar em análise"
                        >
                          <Clock className="h-4 w-4" />
                        </button>
                      )}
                      {(report.status === ReportStatus.PENDING || report.status === ReportStatus.UNDER_REVIEW) && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(report.id, ReportStatus.RESOLVED)}
                            className="text-green-600 hover:text-green-900"
                            title="Marcar como resolvido"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(report.id, ReportStatus.DISMISSED)}
                            className="text-red-600 hover:text-red-900"
                            title="Descartar denúncia"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-gray-500">
            <AlertTriangle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p>Nenhuma denúncia encontrada.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsList;