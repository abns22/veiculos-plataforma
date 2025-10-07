import { useVIP } from '../contexts/VIPContext';

// Função para verificar se uma empresa/usuário é VIP
export const isCompanyVIP = (companyId: number, currentUserId?: number): boolean => {
  // Para teste, vamos considerar que o usuário atual é VIP
  // Em produção, isso viria de uma verificação no backend
  return currentUserId === companyId;
};

// Hook para verificar se o usuário atual é VIP
export const useIsVIP = (): boolean => {
  const { isVIP } = useVIP();
  return isVIP || false;
};
