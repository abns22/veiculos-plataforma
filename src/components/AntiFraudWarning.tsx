import React from 'react';
import { AlertTriangle, Shield, CreditCard } from 'lucide-react';

export const AntiFraudWarning: React.FC = () => {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 my-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-yellow-400" />
        </div>
        <div className="ml-3">
          <div className="flex items-center mb-2">
            <Shield className="h-4 w-4 text-yellow-600 mr-2" />
            <h3 className="text-sm font-semibold text-yellow-800">
              ⚠️ ATENÇÃO: CUIDADO COM GOLPES E FRAUDES
            </h3>
          </div>
          <div className="text-sm text-yellow-700">
            <p className="mb-2">
              <strong>Nossa plataforma NUNCA:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 mb-3">
              <li>Pede dados da sua conta, e-mail, número ou banco</li>
              <li>Envia cobranças por mensagem</li>
              <li>Cobra frete, taxas ou valores adicionais</li>
              <li>Solicita pagamentos antecipados</li>
            </ul>
            <p className="mb-2 text-yellow-800 font-medium">
              <strong>⚠️ TOME CUIDADO ao passar essas informações!</strong>
            </p>
            <div className="flex items-center text-xs text-yellow-600 bg-yellow-100 p-2 rounded">
              <CreditCard className="h-3 w-3 mr-1" />
              <span>
                <strong>IMPORTANTE:</strong> Não pague nada antes de verificar pessoalmente. 
                Nossa plataforma não se responsabiliza por pagamentos indevidos e não cobra nada por fora.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
