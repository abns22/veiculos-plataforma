import React from 'react';
import { SponsorsSidebar } from './SponsorsSidebar';

export const Sponsors: React.FC = () => {
  return (
    <>
      {/* Sidebar Esquerda */}
      <SponsorsSidebar position="left" />
      
      {/* Sidebar Direita */}
      <SponsorsSidebar position="right" />
    </>
  );
};