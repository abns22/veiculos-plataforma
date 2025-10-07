import { api } from './api';
import { 
  UserCoins, 
  HighlightedAd, 
  PaymentData, 
  PaymentResult, 
  HighlightPackage,
  VIPPlan,
  HIGHLIGHT_PACKAGES
} from '../types/vip';

export const vipService = {
  // Obter saldo de moedas do usuário
  getUserCoins: async (): Promise<UserCoins> => {
    // Mock temporário até a API ser implementada
    // Adicionando 2 moedas para teste da empresa@teste.com
    return {
      purchased: 2,
      vip: 0,
      total: 2
    };
    // const response = await api.get('/vip/coins');
    // return response.data;
  },

  // Obter pacotes de destaque disponíveis
  getHighlightPackages: async (): Promise<HighlightPackage[]> => {
    const response = await api.get('/vip/packages');
    return response.data;
  },

  // Obter plano VIP
  getVIPPlan: async (): Promise<VIPPlan> => {
    // Mock temporário até a API ser implementada
    return {
      id: 1,
      name: 'Plano VIP',
      price: 69.90,
      coinsIncluded: 5,
      benefits: ['Selo Premium', '5 moedas/mês', 'Preço especial'],
      isActive: true
    };
    // const response = await api.get('/vip/plan');
    // return response.data;
  },

  // Verificar status VIP do usuário
  getVIPStatus: async (): Promise<{ isVIP: boolean; expiresAt?: string }> => {
    // Mock temporário até a API ser implementada
    return {
      isVIP: false
    };
    // const response = await api.get('/vip/status');
    // return response.data;
  },

  // Comprar pacote de moedas
  purchaseCoins: async (data: PaymentData): Promise<PaymentResult> => {
    const response = await api.post('/vip/purchase-coins', data);
    return response.data;
  },

  // Assinar plano VIP
  subscribeVIP: async (data: PaymentData): Promise<PaymentResult> => {
    const response = await api.post('/vip/subscribe-vip', data);
    return response.data;
  },

  // Obter anúncios destacados do usuário
  getHighlightedAds: async (): Promise<HighlightedAd[]> => {
    // Mock temporário até a API ser implementada
    return [];
    // const response = await api.get('/vip/highlighted-ads');
    // return response.data;
  },

  // Destacar um anúncio
  highlightAd: async (adId: number, adType: 'vehicle' | 'real_estate' | 'land', useVIPCoin: boolean = false): Promise<{ success: boolean; message: string }> => {
    // Mock temporário até a API ser implementada
    console.log(`Mock: Destacando anúncio ${adId} do tipo ${adType} com moeda ${useVIPCoin ? 'VIP' : 'comprada'}`);
    
    // Simular delay da API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      message: 'Anúncio destacado com sucesso! (Simulação)'
    };
    
    // const response = await api.post('/vip/highlight-ad', {
    //   adId,
    //   adType,
    //   useVIPCoin
    // });
    // return response.data;
  },

  // Remover destaque de um anúncio (não reembolsa a moeda)
  removeHighlight: async (highlightId: number): Promise<{ success: boolean; message: string }> => {
    // Mock temporário até a API ser implementada
    console.log(`Mock: Removendo destaque ${highlightId}`);
    
    // Simular delay da API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      message: 'Destaque removido com sucesso! (Simulação)'
    };
    
    // const response = await api.delete(`/vip/highlight/${highlightId}`);
    // return response.data;
  },

  // Obter histórico de transações
  getTransactionHistory: async (): Promise<any[]> => {
    const response = await api.get('/vip/transactions');
    return response.data;
  },

  // Simular pagamento (para desenvolvimento)
  simulatePayment: async (data: PaymentData): Promise<PaymentResult> => {
    // Simulação de pagamento para desenvolvimento
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          transactionId: `TXN_${Date.now()}`,
          coinsAdded: data.packageId ? HIGHLIGHT_PACKAGES.find(p => p.id === data.packageId)?.coins || 0 : 0,
          vipActivated: !!data.vipPlanId,
          message: 'Pagamento processado com sucesso!'
        });
      }, 2000);
    });
  }
};

