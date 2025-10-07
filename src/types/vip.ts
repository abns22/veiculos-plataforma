// Tipos para sistema VIP e destaque

export interface HighlightPackage {
  id: number;
  coins: number;
  price: number;
  pricePerCoin: number;
  description: string;
  isPopular?: boolean;
}

export interface VIPPlan {
  id: number;
  name: string;
  price: number;
  coinsIncluded: number;
  benefits: string[];
  isActive: boolean;
}

export interface UserCoins {
  purchased: number; // Moedas compradas (acumulativas)
  vip: number; // Moedas do plano VIP (expiram mensalmente)
  total: number; // Total disponível
}

export interface HighlightedAd {
  id: number;
  adId: number;
  adType: 'vehicle' | 'real_estate' | 'land';
  title: string;
  price: number;
  images: string[];
  highlightedAt: string;
  expiresAt: string;
  isActive: boolean;
  coinUsed: 'purchased' | 'vip'; // Tipo de moeda usada
}

export interface PaymentData {
  packageId?: number;
  vipPlanId?: number;
  paymentMethod: 'credit_card' | 'pix' | 'boleto';
  installments?: number;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  coinsAdded?: number;
  vipActivated?: boolean;
  message: string;
}

// Preços fixos conforme especificação
export const HIGHLIGHT_PACKAGES: HighlightPackage[] = [
  {
    id: 1,
    coins: 1,
    price: 19.90,
    pricePerCoin: 19.90,
    description: '1 moeda de destaque'
  },
  {
    id: 2,
    coins: 3,
    price: 53.70,
    pricePerCoin: 17.90,
    description: '3 moedas de destaque',
    isPopular: true
  },
  {
    id: 3,
    coins: 5,
    price: 74.50,
    pricePerCoin: 14.90,
    description: '5 moedas de destaque'
  }
];

export const VIP_PLAN: VIPPlan = {
  id: 1,
  name: 'Plano VIP',
  price: 69.90,
  coinsIncluded: 5,
  benefits: [
    'Selo Premium em todos os anúncios',
    '5 moedas de destaque por mês',
    'Preço especial: R$ 14,90 por moeda adicional',
    'Suporte prioritário'
  ],
  isActive: true
};

// Função para calcular preço por moeda baseado na quantidade
export const calculatePricePerCoin = (quantity: number, isVIP: boolean = false): number => {
  if (isVIP) {
    return 14.90; // Usuários VIP sempre pagam R$ 14,90
  }
  
  if (quantity >= 5) {
    return 14.90; // Mais de 5 moedas: R$ 14,90 cada
  } else if (quantity === 3 || quantity === 4) {
    return 17.90; // 3 ou 4 moedas: R$ 17,90 cada
  } else {
    return 19.90; // 1 moeda: R$ 19,90
  }
};

// Função para calcular preço total
export const calculateTotalPrice = (quantity: number, isVIP: boolean = false): number => {
  return quantity * calculatePricePerCoin(quantity, isVIP);
};
