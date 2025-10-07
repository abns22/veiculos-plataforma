import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { reportService } from '../services/api';
import { Report } from '../types';
import ReportDetails from '../components/ReportDetails';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ReportDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, userType } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // Verificar se é admin
  React.useEffect(() => {
    if (!user || userType !== 'user' || !('is_admin' in user) || !user.is_admin) {
      navigate('/');
      return;
    }
  }, [user, userType, navigate]);

  // Buscar detalhes da denúncia
  const { data: report, isLoading: isLoadingReport, error } = useQuery<Report>(
    ['report', id],
    () => reportService.getReport(Number(id)),
    {
      enabled: !!id && userType === 'user' && !!user && 'is_admin' in user && user.is_admin,
      onSettled: () => setIsLoading(false),
      retry: 1,
    }
  );

  const handleBack = () => {
    navigate('/admin');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="text-red-500 text-xl mb-4">Erro ao carregar denúncia</div>
        <button
          onClick={handleBack}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </button>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="text-gray-500 text-xl mb-4">Denúncia não encontrada</div>
        <button
          onClick={handleBack}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            onClick={handleBack}
            className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para o Painel
          </button>
        </div>

        <ReportDetails report={report} onClose={handleBack} />
      </div>
    </div>
  );
};

export default ReportDetailsPage;