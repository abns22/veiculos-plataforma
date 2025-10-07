import React, { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { SponsorsSidebar } from './SponsorsSidebar';

interface LayoutWithSidebarProps {
  children: ReactNode;
  showSponsorsSidebar?: boolean;
  sidebarPosition?: 'left' | 'right';
}

export const LayoutWithSidebar: React.FC<LayoutWithSidebarProps> = ({ 
  children, 
  showSponsorsSidebar = true,
  sidebarPosition = 'right'
}) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex">
        {/* Sidebar dos patrocinadores */}
        {showSponsorsSidebar && (
          <SponsorsSidebar 
            position={sidebarPosition}
          />
        )}
        
        {/* Conteúdo principal */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
};