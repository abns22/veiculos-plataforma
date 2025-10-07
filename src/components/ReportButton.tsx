import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { reportService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { ContentType, ReportType } from '../types';
import toast from 'react-hot-toast';

interface ReportButtonProps {
  contentType: ContentType;
  contentId: number;
}

const ReportButton: React.FC<ReportButtonProps> = ({ contentType, contentId }) => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportData, setReportData] = useState({
    report_type: ReportType.FRAUD,
    description: ''
  });

  const handleOpenModal = () => {
    if (!user) {
      toast.error('Você precisa estar logado para denunciar um anúncio');
      return;
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setReportData({
      report_type: ReportType.FRAUD,
      description: ''
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReportData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reportData.description.trim()) {
      toast.error('Por favor, descreva o motivo da denúncia');
      return;
    }
    
    try {
      setIsSubmitting(true);
      await reportService.createReport({
        content_type: contentType,
        content_id: contentId,
        ...reportData
      });
      
      toast.success('Denúncia enviada com sucesso');
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao enviar denúncia:', error);
      toast.error('Erro ao enviar denúncia. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpenModal}
        className="flex items-center text-red-600 hover:text-red-800 transition-colors"
        title="Denunciar anúncio"
      >
        <AlertTriangle size={18} className="mr-1" />
        <span>Denunciar</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <AlertTriangle className="text-red-600 mr-2" size={20} />
              Denunciar Anúncio
            </h3>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo da denúncia
                </label>
                <select
                  name="report_type"
                  value={reportData.report_type}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value={ReportType.FRAUD}>Fraude ou golpe</option>
                  <option value={ReportType.INAPPROPRIATE_CONTENT}>Conteúdo inapropriado</option>
                  <option value={ReportType.MISLEADING_INFO}>Informações enganosas</option>
                  <option value={ReportType.DUPLICATE}>Anúncio duplicado</option>
                  <option value={ReportType.OTHER}>Outro motivo</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição detalhada
                </label>
                <textarea
                  name="description"
                  value={reportData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Descreva o problema com este anúncio..."
                  required
                ></textarea>
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar Denúncia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ReportButton;