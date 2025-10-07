import React, { useState, useEffect, useMemo } from 'react';
import { Sponsor } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MobileSponsorsBannerProps {
  sponsors: Sponsor[];
  type: 'official' | 'regular';
  position: 'top' | 'bottom';
}

// Função para embaralhar array (Fisher-Yates)
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Função para dividir array em chunks
const chunkArray = <T,>(array: T[], chunkSize: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
};

export const MobileSponsorsBanner: React.FC<MobileSponsorsBannerProps> = ({
  sponsors,
  type,
  position
}) => {
  const [shuffledSponsors, setShuffledSponsors] = useState<Sponsor[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Embaralhar patrocinadores uma vez ao carregar
  useEffect(() => {
    if (sponsors.length > 0) {
      const shuffled = shuffleArray(sponsors);
      setShuffledSponsors(shuffled);
      setIsVisible(true);
    }
  }, [sponsors]);

  // Dividir em grupos de 5
  const chunks = useMemo(() => {
    return chunkArray(shuffledSponsors, 5);
  }, [shuffledSponsors]);

  // Rotação automática
  useEffect(() => {
    if (chunks.length <= 1 || isPaused || !isVisible) return;

    const intervalTime = type === 'official' ? 5000 : 3000;
    
    const interval = setInterval(() => {
      setCurrentPage(prev => (prev + 1) % chunks.length);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [chunks.length, isPaused, type, isVisible]);

  // Se não há patrocinadores, não renderiza
  if (!isVisible || chunks.length === 0) {
    return null;
  }

  const currentSponsors = chunks[currentPage] || [];
  const totalPages = chunks.length;

  // Classes CSS baseadas na posição
  const containerClasses = `
    lg:hidden w-full bg-gray-50 border-y border-gray-200 py-3 px-4
    ${position === 'top' ? 'border-b' : 'border-t'}
  `;

  const titleClasses = `
    text-sm font-medium text-gray-700 text-center mb-3
    ${type === 'official' ? 'text-blue-700' : 'text-gray-600'}
  `;

  return (
    <div 
      className={containerClasses}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Título */}
      <div className="flex items-center justify-center space-x-2 mb-3">
        <h3 className={titleClasses}>
          {type === 'official' ? '🏢 Parceiros Oficiais' : '🏢 Nossos Parceiros'}
        </h3>
        
        {/* Indicadores de páginas */}
        {totalPages > 1 && (
          <div className="flex space-x-1">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentPage 
                    ? type === 'official' ? 'bg-blue-500' : 'bg-gray-500'
                    : 'bg-gray-300'
                }`}
                aria-label={`Página ${index + 1} de ${totalPages}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Container dos logos com animação */}
      <div className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${currentPage * 100}%)`,
          }}
        >
          {chunks.map((chunk, chunkIndex) => (
            <div 
              key={chunkIndex}
              className="w-full flex-shrink-0 flex items-center justify-center space-x-2 px-2"
            >
              {chunk.map((sponsor) => (
                <a
                  key={sponsor.id}
                  href={sponsor.website || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 group"
                  title={sponsor.name}
                >
                  <div className="w-12 h-12 bg-white rounded-lg border border-gray-200 flex items-center justify-center hover:shadow-md transition-shadow duration-200 p-1">
                    <img
                      src={sponsor.logo_url || `data:image/svg+xml;base64,${btoa(`<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" fill="#e5e7eb"/><text x="16" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`}
                      alt={sponsor.name}
                      className="w-full h-full object-contain rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `data:image/svg+xml;base64,${btoa(`<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" fill="#e5e7eb"/><text x="16" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`;
                      }}
                    />
                  </div>
                </a>
              ))}
              
              {/* Preencher espaço restante se menos de 5 patrocinadores */}
              {chunk.length < 5 && (
                Array.from({ length: 5 - chunk.length }).map((_, index) => (
                  <div key={`empty-${index}`} className="w-12 h-12 flex-shrink-0" />
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Controles manuais (opcional, apenas se mais de 1 página) */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2 mt-2">
          <button
            onClick={() => setCurrentPage(prev => prev === 0 ? totalPages - 1 : prev - 1)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Página anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-xs text-gray-500 px-2">
            {currentPage + 1} de {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => (prev + 1) % totalPages)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Próxima página"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
