import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { AlertTriangle, Clock, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { reportService, vehicleService } from '../services/api';
import { Report, ReportStatus, ContentType, ReportType } from '../types';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface ReportDetailsProps {
  report: Report;
  onClose: () => void;
}

const ReportDetails: React.FC<ReportDetailsProps> = ({ report, onClose }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [adminNotes, setAdminNotes] = useState(report.admin_notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mutação para atualizar o status de uma denúncia
  const updateStatusMutation = useMutation(
    ({ id, status, notes }: { id: number; status: string; notes: string }) => 
      reportService.updateReportStatus(id, status, notes),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['reports']);
        toast.success('Status da denúncia atualizado com sucesso');
        onClose();
      },
      onError: () => {
        toast.error('Erro ao atualizar o status da denúncia');
        setIsSubmitting(false);
      }
    }
  );

  const handleUpdateStatus = (status: ReportStatus) => {
    setIsSubmitting(true);
    updateStatusMutation.mutate({ 
      id: report.id, 
      status, 
      notes: adminNotes 
    });
  };

  const getReportTypeName = (type: ReportType) => {
    switch (type) {
      case ReportType.FRAUD:
        return 'Fraude ou golpe';
      case ReportType.INAPPROPRIATE_CONTENT:
        return 'Conteúdo inapropriado';
      case ReportType.MISLEADING_INFO:
        return 'Informações enganosas';
      case ReportType.DUPLICATE:
        return 'Anúncio duplicado';
      case ReportType.OTHER:
        return 'Outro motivo';
      default:
        return 'Desconhecido';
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

  const getStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.PENDING:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" /> Pendente</span>;
      case ReportStatus.UNDER_REVIEW:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" /> Em análise</span>;
      case ReportStatus.RESOLVED:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Resolvido</span>;
      case ReportStatus.DISMISSED:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"><XCircle className="w-3 h-3 mr-1" /> Descartado</span>;
      default:
        return null;
    }
  };

  const handleViewContent = () => {
    switch (report.content_type) {
      case ContentType.Vehicle:
        navigate(`/vehicles/${report.content_id}`);
        break;
      case ContentType.RealEstate:
        navigate(`/properties/${report.content_id}`);
        break;
      case ContentType.Land:
        navigate(`/lands/${report.content_id}`);
        break;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <AlertTriangle className="text-red-600 mr-2" size={20} />
          Denúncia #{report.id}
        </h3>
        <div>
          {getStatusBadge(report.status)}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Tipo de Conteúdo</h4>
            <p className="text-sm font-medium">{getContentTypeName(report.content_type)}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">ID do Conteúdo</h4>
            <p className="text-sm font-medium flex items-center">
              {report.content_id}
              <button 
                onClick={handleViewContent}
                className="ml-2 text-blue-600 hover:text-blue-800"
                title="Ver conteúdo"
              >
                <ExternalLink size={16} />
              </button>
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Motivo da Denúncia</h4>
            <p className="text-sm font-medium">{getReportTypeName(report.report_type)}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Data da Denúncia</h4>
            <p className="text-sm font-medium">{new Date(report.created_at).toLocaleString('pt-BR')}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Usuário</h4>
            <p className="text-sm font-medium">{report.user?.name || `ID: ${report.user_id}`}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Email do Usuário</h4>
            <p className="text-sm font-medium">{report.user?.email || 'Não disponível'}</p>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-500 mb-1">Descrição da Denúncia</h4>
          <div className="bg-gray-50 p-4 rounded-md text-sm">
            {report.description}
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-500 mb-1">Notas do Administrador</h4>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            rows={4}
            placeholder="Adicione notas sobre esta denúncia..."
            disabled={report.status === ReportStatus.RESOLVED || report.status === ReportStatus.DISMISSED}
          ></textarea>
        </div>

        <div className="flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Voltar
          </button>

          <div className="flex space-x-2">
            {(report.status === ReportStatus.PENDING || report.status === ReportStatus.UNDER_REVIEW) && (
              <>
                {report.status === ReportStatus.PENDING && (
                  <button
                    onClick={() => handleUpdateStatus(ReportStatus.UNDER_REVIEW)}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={isSubmitting}
                  >
                    <Clock className="w-4 h-4 mr-1 inline" />
                    Marcar em Análise
                  </button>
                )}
                <button
                  onClick={() => handleUpdateStatus(ReportStatus.RESOLVED)}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  disabled={isSubmitting}
                >
                  <CheckCircle className="w-4 h-4 mr-1 inline" />
                  Resolver
                </button>
                <button
                  onClick={() => handleUpdateStatus(ReportStatus.DISMISSED)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  disabled={isSubmitting}
                >
                  <XCircle className="w-4 h-4 mr-1 inline" />
                  Descartar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;