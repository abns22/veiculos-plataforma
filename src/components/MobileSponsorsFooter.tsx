import React, { useEffect, useState } from 'react';
import { Sponsor } from '../types';
import { sponsorService } from '../services/api';
import { MobileSponsorsBanner } from './MobileSponsorsBanner';

export const MobileSponsorsFooter: React.FC = () => {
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

  // Filtrar apenas patrocinadores regulares
  const regularSponsors = sponsors.filter(sponsor => sponsor.category === 'sponsor');

  // Se não há patrocinadores regulares, não renderiza nada
  if (regularSponsors.length === 0) {
    return null;
  }

  return (
    <MobileSponsorsBanner 
      sponsors={regularSponsors}
      type="regular"
      position="bottom"
    />
  );
};
