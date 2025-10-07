import React, { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { Sponsors } from './Sponsors';
import { MobileSponsors } from './MobileSponsors';
import { MobileSponsorsFooter } from './MobileSponsorsFooter';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      {/* Banner de Patrocinadores Oficiais Mobile (Topo) */}
      <MobileSponsors />
      
      <div className="flex-1 relative">
        {/* Sidebars de Patrocinadores Desktop */}
        <Sponsors />
        
        {/* Conteúdo Principal */}
        <main className="flex-1 lg:ml-32 lg:mr-32">
          {children}
        </main>
      </div>
      
      {/* Banner de Patrocinadores Regulares Mobile (Rodapé) */}
      <MobileSponsorsFooter />
      
      <Footer />
    </div>
  );
};
