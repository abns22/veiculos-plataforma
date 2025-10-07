import React from 'react';
import { LayoutWithSidebar } from '../components/LayoutWithSidebar';

export const ExampleWithSidebar: React.FC = () => {
  return (
    <LayoutWithSidebar showSponsorsSidebar={true} sidebarPosition="right">
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Página com Sidebar de Patrocinadores
        </h1>
        
        <div className="prose max-w-none">
          <p className="text-gray-600 mb-4">
            Esta é uma página de exemplo que mostra como usar o layout com sidebar de patrocinadores.
            A sidebar fica fixa na lateral direita (ou esquerda) e não acompanha a rolagem da página.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">Vantagens do Novo Layout</h2>
              <ul className="space-y-2 text-gray-600">
                <li>• Patrocinadores nas laterais</li>
                <li>• Organização vertical</li>
                <li>• Começa logo abaixo do header</li>
                <li>• Lados espelhados</li>
                <li>• Design responsivo</li>
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-3">Como Usar</h2>
              <div className="space-y-2 text-gray-600">
                <p><strong>Layout padrão:</strong> Sidebars nas laterais</p>
                <p><strong>Posição:</strong> Logo abaixo do header</p>
                <p><strong>Organização:</strong> Vertical, um abaixo do outro</p>
                <p><strong>Responsivo:</strong> Oculta em telas pequenas</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-3">Características do Layout</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Sidebar Esquerda</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Patrocinadores oficiais primeiro</li>
                  <li>• Patrocinadores comuns depois</li>
                  <li>• Badge "OFICIAL" destacado</li>
                  <li>• Links para websites</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Sidebar Direita</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Mesmo conteúdo da esquerda</li>
                  <li>• Layout espelhado</li>
                  <li>• Organização vertical</li>
                  <li>• Hover effects elegantes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutWithSidebar>
  );
};