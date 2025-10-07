import React, { useEffect, useState } from 'react';
import { Sponsor } from '../types';
import { sponsorService } from '../services/api';

interface SponsorsSidebarProps {
  position: 'left' | 'right';
}

export const SponsorsSidebar: React.FC<SponsorsSidebarProps> = ({ position }) => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchSponsors = async () => {
      try {
        setLoading(true);
        const data = await sponsorService.getSponsors();
        setSponsors(data.filter((sponsor: Sponsor) => sponsor.is_active));
      } catch (err) {
        console.error('Erro ao buscar patrocinadores:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSponsors();
  }, []);

  // Se não houver patrocinadores ativos, não renderiza nada
  if ((!sponsors || sponsors.length === 0) && !loading) {
    return null;
  }

  // Separar patrocinadores por categoria e ordenar
  const officialSponsors = sponsors
    .filter(sponsor => sponsor.category === 'official')
    .sort((a, b) => a.name.localeCompare(b.name));
  
  const regularSponsors = sponsors
    .filter(sponsor => sponsor.category === 'sponsor')
    .sort((a, b) => a.name.localeCompare(b.name));

  // Combinar todos os patrocinadores em ordem: oficiais primeiro, depois regulares
  const allSponsors = [...officialSponsors, ...regularSponsors];

  if (allSponsors.length === 0) {
    return null;
  }

  const sidebarClasses = `
    absolute top-0 w-32 h-full bg-gray-50 border-gray-200 overflow-y-auto z-10
    ${position === 'left' ? 'left-0 border-r' : 'right-0 border-l'}
    hidden lg:block
  `;

  return (
    <aside className={sidebarClasses}>
      <div className="p-2 space-y-4">
        {/* Título */}
        <div className="text-center">
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Parceiros
          </h3>
          <div className="w-6 h-0.5 bg-gray-300 mx-auto mt-1"></div>
        </div>

        {/* Patrocinadores Oficiais */}
        {officialSponsors.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide text-center">
              Oficiais
            </h4>
            <div className="space-y-2">
              {officialSponsors.map((sponsor) => (
                <div key={sponsor.id} className="relative">
                  <a 
                    href={sponsor.website || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block group"
                    title={`${sponsor.name}${sponsor.description ? ` - ${sponsor.description}` : ''}`}
                  >
                    <div className="bg-gray-100 rounded p-2 border border-gray-200 hover:bg-gray-200 transition-colors duration-200">
                      <div className="flex flex-col items-center space-y-1">
                        <div className="relative">
                          <img 
                            src={sponsor.logo_url || `data:image/svg+xml;base64,${btoa(`<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" fill="#e5e7eb"/><text x="16" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`} 
                            alt={sponsor.name} 
                            className="w-8 h-8 object-contain rounded"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = `data:image/svg+xml;base64,${btoa(`<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" fill="#e5e7eb"/><text x="16" y="20" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`;
                            }}
                          />
                          <div className="absolute -top-0.5 -right-0.5 bg-blue-500 text-white text-xs px-1 py-0.5 rounded-full font-bold text-[10px]">
                            O
                          </div>
                        </div>
                        <p className="text-[10px] font-medium text-gray-600 text-center leading-tight">
                          {sponsor.name}
                        </p>
                      </div>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Patrocinadores Regulares */}
        {regularSponsors.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide text-center">
              Patrocinadores
            </h4>
            <div className="space-y-1">
              {regularSponsors.map((sponsor) => (
                <div key={sponsor.id}>
                  <a 
                    href={sponsor.website || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block group"
                    title={`${sponsor.name}${sponsor.description ? ` - ${sponsor.description}` : ''}`}
                  >
                    <div className="bg-white rounded p-1.5 border border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex flex-col items-center space-y-1">
                        <img 
                          src={sponsor.logo_url || `data:image/svg+xml;base64,${btoa(`<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" fill="#e5e7eb"/><text x="12" y="16" text-anchor="middle" font-family="Arial" font-size="10" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`} 
                          alt={sponsor.name} 
                          className="w-6 h-6 object-contain rounded"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `data:image/svg+xml;base64,${btoa(`<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" fill="#e5e7eb"/><text x="12" y="16" text-anchor="middle" font-family="Arial" font-size="10" fill="#6b7280">${sponsor.name.charAt(0)}</text></svg>`)}`;
                          }}
                        />
                        <p className="text-[10px] font-medium text-gray-500 text-center leading-tight">
                          {sponsor.name}
                        </p>
                      </div>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer da sidebar */}
        <div className="pt-2 border-t border-gray-200">
          <p className="text-[10px] text-gray-400 text-center">
            Apoie nossos parceiros
          </p>
        </div>
      </div>
    </aside>
  );
};