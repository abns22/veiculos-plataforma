import React, { useState, useEffect } from 'react';
import { QrCode, Copy, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface PixPaymentProps {
  amount: number;
  description: string;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

export const PixPayment: React.FC<PixPaymentProps> = ({
  amount,
  description,
  onSuccess,
  onError,
  onCancel
}) => {
  const [pixCode, setPixCode] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutos

  // Simular geração do PIX
  useEffect(() => {
    const generatePix = async () => {
      try {
        setIsLoading(true);
        
        // Simular chamada para API do Stripe para criar PIX
        const response = await fetch('/api/vip/purchase-coins', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            amount: amount,
            description: description,
            payment_method: 'pix'
          })
        });

        const data = await response.json();
        
        if (data.pix_code) {
          setPixCode(data.pix_code);
          setQrCode(data.qr_code || '');
        } else {
          // Simular PIX para teste
          const mockPixCode = `00020126580014br.gov.bcb.pix0136${Date.now()}520400005303986540${amount.toFixed(2)}5802BR5913Teste Empresa6008Brasilia62070503***6304${Math.random().toString(36).substr(2, 4)}`;
          setPixCode(mockPixCode);
          setQrCode(`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`);
        }
      } catch (error) {
        onError('Erro ao gerar PIX');
      } finally {
        setIsLoading(false);
      }
    };

    generatePix();
  }, [amount, description, onError]);

  // Timer de expiração
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onError('PIX expirado. Tente novamente.');
    }
  }, [timeLeft, onError]);

  const copyPixCode = async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      setCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erro ao copiar código PIX');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Gerando PIX...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <QrCode className="w-5 h-5 text-green-600" />
          <h3 className="font-medium text-green-800">Pagamento PIX</h3>
        </div>
        <p className="text-sm text-green-700">
          Valor: <strong>R$ {amount.toFixed(2)}</strong>
        </p>
        <p className="text-sm text-green-700">
          {description}
        </p>
      </div>

      {/* Timer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-yellow-600" />
          <span className="text-sm font-medium text-yellow-800">
            PIX expira em: <strong className="text-lg">{formatTime(timeLeft)}</strong>
          </span>
        </div>
      </div>

      {/* QR Code */}
      <div className="text-center">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Escaneie o QR Code</h4>
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
          {qrCode ? (
            <img
              src={qrCode}
              alt="QR Code PIX"
              className="w-48 h-48 mx-auto"
            />
          ) : (
            <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
              <QrCode className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Código PIX */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-gray-900">Ou copie o código PIX</h4>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-700">Código PIX:</span>
            <button
              onClick={copyPixCode}
              className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>
          <div className="bg-white border border-gray-300 rounded p-3 font-mono text-sm break-all">
            {pixCode}
          </div>
        </div>
      </div>

      {/* Instruções */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h5 className="font-medium text-blue-800 mb-2">Como pagar com PIX</h5>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Abra o app do seu banco</li>
              <li>Escaneie o QR Code ou cole o código PIX</li>
              <li>Confirme os dados e finalize o pagamento</li>
              <li>O pagamento será processado automaticamente</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Botões */}
      <div className="flex space-x-3">
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-400 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={() => onSuccess({ payment_method: 'pix', amount, description })}
          className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Já Paguei</span>
        </button>
      </div>
    </div>
  );
};
