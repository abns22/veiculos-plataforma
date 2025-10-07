import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { vipService } from '../services/vipService';
import { UserCoins, HighlightedAd, VIPPlan, HighlightPackage } from '../types/vip';
import toast from 'react-hot-toast';

interface VIPContextType {
  // Estado
  userCoins: UserCoins | null;
  highlightedAds: HighlightedAd[];
  vipPlan: VIPPlan | null;
  isVIP: boolean;
  isLoading: boolean;
  
  // Ações
  refreshCoins: () => void;
  refreshHighlightedAds: () => void;
  highlightAd: (adId: number, adType: 'vehicle' | 'real_estate' | 'land', adData: { title: string; price: number; images: string[] }, useVIPCoin?: boolean) => Promise<boolean>;
  removeHighlight: (highlightId: number) => Promise<boolean>;
  purchaseCoins: (packageId: number, paymentMethod: string) => Promise<boolean>;
  subscribeVIP: (paymentMethod: string) => Promise<boolean>;
}

const VIPContext = createContext<VIPContextType | undefined>(undefined);

export const useVIP = () => {
  const context = useContext(VIPContext);
  if (!context) {
    throw new Error('useVIP deve ser usado dentro de um VIPProvider');
  }
  return context;
};

interface VIPProviderProps {
  children: ReactNode;
}

export const VIPProvider: React.FC<VIPProviderProps> = ({ children }) => {
  const queryClient = useQueryClient();
  const [isVIP, setIsVIP] = useState(() => {
    const saved = localStorage.getItem('vip-status');
    const vipStatus = saved ? JSON.parse(saved) : false; // VIP inativo por padrão
    console.log('VIP Status inicial:', { saved, vipStatus });
    return vipStatus;
  });
  
  // Estado local para simular comportamento real com persistência no localStorage
  const [localCoins, setLocalCoins] = useState(() => {
    const saved = localStorage.getItem('vip-coins');
    const defaultCoins = { purchased: 2, vip: 0, total: 2 }; // Sem moedas VIP por padrão
    const coins = saved ? JSON.parse(saved) : defaultCoins;
    console.log('Coins inicial:', { saved, coins });
    return coins;
  });
  
  const [localHighlightedAds, setLocalHighlightedAds] = useState<HighlightedAd[]>(() => {
    const saved = localStorage.getItem('vip-highlighted-ads');
    return saved ? JSON.parse(saved) : [];
  });

  // Funções para salvar no localStorage
  const saveCoinsToStorage = (coins: typeof localCoins) => {
    localStorage.setItem('vip-coins', JSON.stringify(coins));
  };

  const saveHighlightedAdsToStorage = (ads: HighlightedAd[]) => {
    localStorage.setItem('vip-highlighted-ads', JSON.stringify(ads));
  };

  const saveVIPStatusToStorage = (vipStatus: boolean) => {
    localStorage.setItem('vip-status', JSON.stringify(vipStatus));
  };

  // Salvar status VIP quando mudar
  React.useEffect(() => {
    saveVIPStatusToStorage(isVIP);
    console.log('VIP Status salvo:', isVIP);
  }, [isVIP]);

  // Corrigir moedas se estiverem zeradas ou negativas
  React.useEffect(() => {
    if (localCoins.total <= 0 || localCoins.purchased < 0) {
      const defaultCoins = { purchased: 2, vip: 0, total: 2 };
      setLocalCoins(defaultCoins);
      saveCoinsToStorage(defaultCoins);
      console.log('Moedas corrigidas:', defaultCoins);
    }
  }, [localCoins.total, localCoins.purchased]);

  // Corrigir moedas negativas
  React.useEffect(() => {
    if (localCoins.purchased < 0) {
      const correctedCoins = {
        purchased: Math.max(0, localCoins.purchased),
        vip: localCoins.vip,
        total: Math.max(0, localCoins.purchased) + localCoins.vip
      };
      setLocalCoins(correctedCoins);
      saveCoinsToStorage(correctedCoins);
      console.log('Moedas corrigidas:', correctedCoins);
    }
  }, [localCoins.purchased]);

  // Buscar saldo de moedas
  const { 
    data: userCoins, 
    isLoading: isLoadingCoins,
    refetch: refreshCoins 
  } = useQuery('user-coins', vipService.getUserCoins, {
    retry: false, // Não tentar novamente em caso de erro
    refetchOnWindowFocus: false, // Não recarregar ao focar na janela
    onSuccess: (data) => {
      console.log('Moedas carregadas:', data);
    },
    onError: (error) => {
      console.log('Erro ao carregar moedas (API não implementada):', error);
    }
  });

  // Buscar anúncios destacados
  const { 
    data: highlightedAds = [], 
    isLoading: isLoadingAds,
    refetch: refreshHighlightedAds 
  } = useQuery('highlighted-ads', vipService.getHighlightedAds, {
    retry: false, // Não tentar novamente em caso de erro
    refetchOnWindowFocus: false, // Não recarregar ao focar na janela
    onSuccess: (data) => {
      console.log('Anúncios destacados carregados:', data);
    },
    onError: (error) => {
      console.log('Erro ao carregar anúncios destacados (API não implementada):', error);
    }
  });

  // Buscar plano VIP
  const { 
    data: vipPlan, 
    isLoading: isLoadingPlan 
  } = useQuery('vip-plan', vipService.getVIPPlan, {
    retry: false, // Não tentar novamente em caso de erro
    refetchOnWindowFocus: false, // Não recarregar ao focar na janela
    onSuccess: (data) => {
      console.log('Plano VIP carregado:', data);
    },
    onError: (error) => {
      console.log('Erro ao carregar plano VIP (API não implementada):', error);
    }
  });

  // Verificar status VIP
  const { 
    data: vipStatus, 
    isLoading: isLoadingStatus 
  } = useQuery('vip-status', vipService.getVIPStatus, {
    retry: false, // Não tentar novamente em caso de erro
    refetchOnWindowFocus: false, // Não recarregar ao focar na janela
    onSuccess: (data) => {
      setIsVIP(data.isVIP);
      console.log('Status VIP:', data);
    },
    onError: (error) => {
      console.log('Erro ao carregar status VIP (API não implementada):', error);
    }
  });

  // Mutation para destacar anúncio
  const highlightMutation = useMutation(
    ({ adId, adType, useVIPCoin }: { adId: number; adType: 'vehicle' | 'real_estate' | 'land'; useVIPCoin: boolean }) =>
      vipService.highlightAd(adId, adType, useVIPCoin),
    {
      onSuccess: (data) => {
        if (data.success) {
          toast.success('Anúncio destacado com sucesso!');
          refreshCoins();
          refreshHighlightedAds();
        } else {
          toast.error(data.message);
        }
      },
      onError: (error: any) => {
        toast.error('Erro ao destacar anúncio: ' + (error.message || 'Erro desconhecido'));
      }
    }
  );

  // Mutation para remover destaque
  const removeHighlightMutation = useMutation(
    (highlightId: number) => vipService.removeHighlight(highlightId),
    {
      onSuccess: (data) => {
        if (data.success) {
          toast.success('Destaque removido com sucesso!');
          refreshHighlightedAds();
        } else {
          toast.error(data.message);
        }
      },
      onError: (error: any) => {
        toast.error('Erro ao remover destaque: ' + (error.message || 'Erro desconhecido'));
      }
    }
  );

  // Mutation para comprar moedas
  const purchaseCoinsMutation = useMutation(
    ({ packageId, paymentMethod }: { packageId: number; paymentMethod: string }) =>
      vipService.purchaseCoins({ packageId, paymentMethod: paymentMethod as any }),
    {
      onSuccess: (data) => {
        if (data.success) {
          toast.success(`Pagamento realizado! ${data.coinsAdded} moedas adicionadas à sua conta.`);
          refreshCoins();
        } else {
          toast.error(data.message);
        }
      },
      onError: (error: any) => {
        toast.error('Erro no pagamento: ' + (error.message || 'Erro desconhecido'));
      }
    }
  );

  // Mutation para assinar VIP
  const subscribeVIPMutation = useMutation(
    (paymentMethod: string) => vipService.subscribeVIP({ vipPlanId: 1, paymentMethod: paymentMethod as any }),
    {
      onSuccess: (data) => {
        if (data.success) {
          toast.success('Plano VIP ativado com sucesso!');
          refreshCoins();
          setIsVIP(true);
        } else {
          toast.error(data.message);
        }
      },
      onError: (error: any) => {
        toast.error('Erro na assinatura VIP: ' + (error.message || 'Erro desconhecido'));
      }
    }
  );

  // Funções expostas
  const highlightAd = async (adId: number, adType: 'vehicle' | 'real_estate' | 'land', adData: { title: string; price: number; images: string[] }, useVIPCoin: boolean = false): Promise<boolean> => {
    try {
      // Verificar se tem moedas suficientes
      if (localCoins.total < 1) {
        toast.error('Moedas insuficientes!');
        return false;
      }

      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Lógica: usar moedas VIP primeiro, depois moedas compradas
      let newCoins = { ...localCoins };
      let coinUsed = 'purchased';
      
      if (newCoins.vip > 0) {
        // Usar moeda VIP primeiro
        newCoins.vip -= 1;
        coinUsed = 'vip';
        console.log('Usando moeda VIP. Restantes:', newCoins.vip);
      } else if (newCoins.purchased > 0) {
        // Usar moeda comprada se não tiver VIP
        newCoins.purchased -= 1;
        coinUsed = 'purchased';
        console.log('Usando moeda comprada. Restantes:', newCoins.purchased);
      } else {
        toast.error('Moedas insuficientes!');
        return false;
      }
      
      newCoins.total = newCoins.purchased + newCoins.vip;
      setLocalCoins(newCoins);
      saveCoinsToStorage(newCoins);

      // Adicionar anúncio destacado
      const newHighlight: HighlightedAd = {
        id: Date.now(), // ID temporário
        adId,
        adType,
        title: adData.title,
        price: adData.price,
        images: adData.images,
        highlightedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias
        isActive: true,
        coinUsed: coinUsed as 'vip' | 'purchased'
      };

      const newHighlightedAds = [...localHighlightedAds, newHighlight];
      setLocalHighlightedAds(newHighlightedAds);
      saveHighlightedAdsToStorage(newHighlightedAds);

      toast.success('Anúncio destacado com sucesso!');
      return true;
    } catch (error) {
      toast.error('Erro ao destacar anúncio');
      return false;
    }
  };

  const removeHighlight = async (highlightId: number): Promise<boolean> => {
    try {
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 500));

      // Remover anúncio destacado
      const newHighlightedAds = localHighlightedAds.filter(ad => ad.id !== highlightId);
      setLocalHighlightedAds(newHighlightedAds);
      saveHighlightedAdsToStorage(newHighlightedAds);

      toast.success('Destaque removido com sucesso!');
      return true;
    } catch (error) {
      toast.error('Erro ao remover destaque');
      return false;
    }
  };

  const purchaseCoins = async (packageId: number, paymentMethod: string): Promise<boolean> => {
    try {
      // Se for cartão de crédito, retornar false para abrir modal do Stripe
      if (paymentMethod === 'credit_card') {
        return false;
      }
      
      // Para outros métodos, usar a API normal
      const result = await purchaseCoinsMutation.mutateAsync({ packageId, paymentMethod });
      return result.success;
    } catch (error) {
      return false;
    }
  };

  const subscribeVIP = async (paymentMethod: string): Promise<boolean> => {
    try {
      const result = await subscribeVIPMutation.mutateAsync(paymentMethod);
      return result.success;
    } catch (error) {
      return false;
    }
  };

  const isLoading = isLoadingCoins || isLoadingAds || isLoadingPlan || isLoadingStatus;

  const value: VIPContextType = {
    userCoins: localCoins, // Usar estado local em vez da API
    highlightedAds: localHighlightedAds, // Usar estado local em vez da API
    vipPlan: vipPlan || null,
    isVIP: isVIP, // Usar estado real do VIP
    isLoading,
    refreshCoins,
    refreshHighlightedAds,
    highlightAd,
    removeHighlight,
    purchaseCoins,
    subscribeVIP
  };

  // Debug do estado VIP
  console.log('VIPContext - isVIP:', isVIP, 'localCoins:', localCoins);

  return (
    <VIPContext.Provider value={value}>
      {children}
    </VIPContext.Provider>
  );
};
