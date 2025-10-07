import React, { useEffect, useState } from 'react';
import { Sponsor } from '../types';
import { sponsorService } from '../services/api';
import { MobileSponsorsBanner } from './MobileSponsorsBanner';

export const MobileSponsors: React.FC = () => {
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
  if (loading || sponsors.length === 0) {
    return null;
  }

  // Separar patrocinadores por categoria
  const officialSponsors = sponsors.filter(sponsor => sponsor.category === 'official');
  const regularSponsors = sponsors.filter(sponsor => sponsor.category === 'sponsor');

  return (
    <>
      {/* Banner de Patrocinadores Oficiais no Topo */}
      {officialSponsors.length > 0 && (
        <MobileSponsorsBanner 
          sponsors={officialSponsors}
          type="official"
          position="top"
        />
      )}
    </>
  );
};
