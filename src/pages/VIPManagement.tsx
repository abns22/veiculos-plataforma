import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  Star, 
  Crown, 
  Coins, 
  CreditCard, 
  Calendar, 
  Filter, 
  Search,
  Plus,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  Clock,
  Zap
} from 'lucide-react';
import { useVIP } from '../contexts/VIPContext';
import { useAuth } from '../contexts/AuthContext';
import { vehicleService, propertyService, landService } from '../services/api';
import { HIGHLIGHT_PACKAGES, VIP_PLAN, calculatePricePerCoin, calculateTotalPrice } from '../types/vip';
import { Vehicle, RealEstate, Land } from '../types';
import { formatPrice } from '../utils/formatPrice';
import { HighlightBadge } from '../components/HighlightBadge';
import { StripePayment } from '../components/StripePayment';
import { PixPayment } from '../components/PixPayment';
import { getPropertyImageUrl, getVehicleImageUrl } from '../utils/imageUtils';
import toast from 'react-hot-toast';

export const VIPManagement: React.FC = () => {
  const { user, userType } = useAuth();
  const { 
    userCoins, 
    highlightedAds, 
    vipPlan,
    isVIP, 
    isLoading, 
    highlightAd, 
    removeHighlight,
    purchaseCoins,
    subscribeVIP
  } = useVIP();

  // Debug VIP status
  console.log('VIP Management - isVIP:', isVIP, 'type:', typeof isVIP);
  console.log('VIP Management - userCoins:', userCoins);
  console.log('VIP Management - vipPlan:', vipPlan);
  console.log('VIP Management - Condição isVIP:', isVIP === true);
  console.log('VIP Management - Condição !!isVIP:', !!isVIP);

  const [activeTab, setActiveTab] = useState<'overview' | 'highlight' | 'purchase' | 'vip'>('overview');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'vehicle' | 'real_estate' | 'land'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'pix'>('pix');
  const [showHighlightConfirm, setShowHighlightConfirm] = useState(false);
  const [selectedAdForHighlight, setSelectedAdForHighlight] = useState<{ id: number; type: 'vehicle' | 'real_estate' | 'land'; title: string; price: number; images: string[] } | null>(null);
  
  // Estados para compra customizada de moedas
  const [customQuantity, setCustomQuantity] = useState(1);
  const [showCustomPurchase, setShowCustomPurchase] = useState(false);
  
  // Estados para Stripe
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [stripeAmount, setStripeAmount] = useState(0);
  const [stripeDescription, setStripeDescription] = useState('');
  const [stripeType, setStripeType] = useState<'coins' | 'vip'>('coins');
  
  // Estados para PIX
  const [showPixModal, setShowPixModal] = useState(false);
  const [pixAmount, setPixAmount] = useState(0);
  const [pixDescription, setPixDescription] = useState('');
  const [pixType, setPixType] = useState<'coins' | 'vip'>('coins');
  
  // Estado para identificar se é VIP
  const [isVipPurchase, setIsVipPurchase] = useState(false);

  // Buscar anúncios do usuário
  const { data: userVehiclesData } = useQuery(
    'user-vehicles-vip',
    () => userType === 'user' 
      ? vehicleService.getUserVehicles({ per_page: 100 })
      : vehicleService.getVehicles({ company_id: user?.id, per_page: 100 }),
    { 
      select: (response) => {
        console.log('Veículos do usuário - Response completa:', response);
        console.log('Veículos do usuário - Data:', response.data);
        return response.data;
      },
      enabled: !!user?.id
    }
  );

  const { data: userPropertiesData } = useQuery(
    'user-properties-vip',
    () => propertyService.getCompanyProperties(user?.id || 0, { per_page: 100 }),
    { 
      select: (response) => {
        console.log('Imóveis do usuário - Response completa:', response);
        console.log('Imóveis do usuário - Data:', response.data);
        return response.data;
      },
      enabled: !!user?.id
    }
  );

  const { data: userLandsData } = useQuery(
    'user-lands-vip',
    () => landService.getCompanyLands(user?.id || 0, { per_page: 100 }),
    { 
      select: (response) => {
        console.log('Terrenos do usuário - Response completa:', response);
        console.log('Terrenos do usuário - Data:', response.data);
        return response.data || response;
      },
      enabled: !!user?.id
    }
  );

  const userVehicles = userVehiclesData?.vehicles || [];
  const userProperties = userPropertiesData?.properties || [];
  const userLands = userLandsData?.lands || userLandsData || [];

  // Combinar todos os anúncios
  const allUserAds = [
    ...userVehicles.map((ad: Vehicle) => ({ ...ad, type: 'vehicle' as const })),
    ...userProperties.map((ad: RealEstate) => ({ 
      ...ad, 
      type: 'real_estate' as const,
      price: ad.price_total || 0 // Usar price_total para imóveis
    })),
    ...userLands.map((ad: Land) => ({ 
      ...ad, 
      type: 'land' as const,
      price: ad.price_total || 0 // Usar price_total para terrenos
    }))
  ];

  // Debug: Verificar estrutura dos dados (removido após correção)
  // console.log('Debug allUserAds:', allUserAds);

  // Filtrar anúncios
  const filteredAds = allUserAds.filter(ad => {
    const matchesCategory = selectedCategory === 'all' || ad.type === selectedCategory;
    const matchesSearch = ad.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Verificar se anúncio está destacado
  const isAdHighlighted = (adId: number, adType: string) => {
    return highlightedAds.some(highlight => 
      highlight.adId === adId && highlight.adType === adType && highlight.isActive
    );
  };

  // Obter destaque do anúncio
  const getAdHighlight = (adId: number, adType: string) => {
    return highlightedAds.find(highlight => 
      highlight.adId === adId && highlight.adType === adType
    );
  };

  // Mostrar modal de confirmação para destacar anúncio
  const handleHighlightClick = (adId: number, adType: 'vehicle' | 'real_estate' | 'land') => {
    if (!userCoins || userCoins.total === 0) {
      toast.error('Você não tem moedas suficientes para destacar este anúncio');
      return;
    }

    // Encontrar o anúncio nos dados locais
    const ad = allUserAds.find(a => a.id === adId && a.type === adType);
    if (!ad) {
      toast.error('Anúncio não encontrado');
      return;
    }

    // Preparar dados do anúncio para o modal
    setSelectedAdForHighlight({
      id: adId,
      type: adType,
      title: ad.title,
      price: ad.price || 0,
      images: ad.images || []
    });
    setShowHighlightConfirm(true);
  };

  // Destacar anúncio após confirmação
  const handleHighlightAd = async () => {
    if (!selectedAdForHighlight) return;

    const { id: adId, type: adType, title, price, images } = selectedAdForHighlight;
    const useVIPCoin = isVIP && userCoins && userCoins.vip > 0;
    const adData = { title, price, images };
    
    const success = await highlightAd(adId, adType, adData, useVIPCoin || false);
    
    if (success) {
      toast.success('Anúncio destacado com sucesso!');
      setShowHighlightConfirm(false);
      setSelectedAdForHighlight(null);
    }
  };

  // Remover destaque
  const handleRemoveHighlight = async (highlightId: number) => {
    const confirmed = window.confirm(
      '⚠️ ATENÇÃO: Ao remover o destaque, a moeda utilizada será PERDIDA e NÃO será reembolsada.\n\n' +
      'Tem certeza que deseja continuar?'
    );
    
    if (!confirmed) return;
    
    const success = await removeHighlight(highlightId);
    if (success) {
      toast.success('Destaque removido com sucesso!');
    }
  };

  // Comprar moedas
  const handlePurchaseCoins = async (packageId: number) => {
    setSelectedPackage(packageId);
    setIsVipPurchase(false); // Não é VIP
    
    const packageData = HIGHLIGHT_PACKAGES.find(pkg => pkg.id === packageId);
    if (!packageData) return;
    
    // Sempre abrir modal de seleção de método primeiro
    setShowPaymentModal(true);
  };

  // Processar pagamento
  const handlePayment = async () => {
    // Fechar modal de seleção
    setShowPaymentModal(false);

    // Se for compra de moedas
    if (!isVipPurchase && selectedPackage) {
      // Verificar se é compra customizada
      if (selectedPackage === 999) {
        const pricePerCoin = calculatePricePerCoin(customQuantity, isVIP);
        const totalPrice = calculateTotalPrice(customQuantity, isVIP);

        // Se for cartão de crédito, abrir modal do Stripe
        if (paymentMethod === 'credit_card') {
          setStripeAmount(totalPrice);
          setStripeDescription(`${customQuantity} moeda${customQuantity > 1 ? 's' : ''} de destaque`);
          setStripeType('coins');
          setShowStripeModal(true);
        } 
        // Se for PIX, abrir modal do PIX
        else if (paymentMethod === 'pix') {
          setPixAmount(totalPrice);
          setPixDescription(`${customQuantity} moeda${customQuantity > 1 ? 's' : ''} de destaque`);
          setPixType('coins');
          setShowPixModal(true);
        } 
        // Para outros métodos, usar API normal
        else {
          const success = await purchaseCoins(selectedPackage, paymentMethod);
          if (success) {
            setSelectedPackage(null);
            setCustomQuantity(1);
          }
        }
      } else {
        // Compra de pacote normal
        const packageData = HIGHLIGHT_PACKAGES.find(pkg => pkg.id === selectedPackage);
        if (!packageData) return;

        // Se for cartão de crédito, abrir modal do Stripe
        if (paymentMethod === 'credit_card') {
          setStripeAmount(packageData.price);
          setStripeDescription(`${packageData.coins} moeda${packageData.coins > 1 ? 's' : ''} de destaque`);
          setStripeType('coins');
          setShowStripeModal(true);
        } 
        // Se for PIX, abrir modal do PIX
        else if (paymentMethod === 'pix') {
          setPixAmount(packageData.price);
          setPixDescription(`${packageData.coins} moeda${packageData.coins > 1 ? 's' : ''} de destaque`);
          setPixType('coins');
          setShowPixModal(true);
        } 
        // Para outros métodos, usar API normal
        else {
          const success = await purchaseCoins(selectedPackage, paymentMethod);
          if (success) {
            setSelectedPackage(null);
          }
        }
      }
    } 
    // Se for assinatura VIP
    else if (isVipPurchase) {
      // Se for cartão de crédito, abrir modal do Stripe
      if (paymentMethod === 'credit_card') {
        setStripeAmount(VIP_PLAN.price);
        setStripeDescription('Plano VIP mensal');
        setStripeType('vip');
        setShowStripeModal(true);
      } 
      // Se for PIX, abrir modal do PIX
      else if (paymentMethod === 'pix') {
        setPixAmount(VIP_PLAN.price);
        setPixDescription('Plano VIP mensal');
        setPixType('vip');
        setShowPixModal(true);
      } 
      // Para outros métodos, usar API normal
      else {
        const success = await subscribeVIP(paymentMethod);
        if (success) {
          toast.success('Plano VIP ativado com sucesso!');
        }
      }
    }
  };

  // Função para comprar moedas customizadas
  const handleCustomPurchase = () => {
    if (customQuantity < 1) {
      toast.error('Quantidade deve ser pelo menos 1 moeda');
      return;
    }

    // Definir como compra customizada e abrir modal de seleção de método
    setSelectedPackage(999); // ID especial para compra customizada
    setIsVipPurchase(false);
    setShowPaymentModal(true);
  };

  // Assinar VIP
  const handleSubscribeVIP = async () => {
    setSelectedPackage(null); // Limpar pacote selecionado
    setIsVipPurchase(true); // É VIP
    
    // Sempre abrir modal de seleção de método primeiro
    setShowPaymentModal(true);
  };

  // Callback de sucesso do Stripe
  const handleStripeSuccess = (paymentIntent: any) => {
    toast.success('Pagamento realizado com sucesso!');
    setShowStripeModal(false);
    
    if (stripeType === 'coins') {
      // Verificar se é compra customizada
      if (selectedPackage === 999) {
        const newCoins = {
          purchased: (userCoins?.purchased || 0) + customQuantity,
          vip: userCoins?.vip || 0,
          total: (userCoins?.purchased || 0) + customQuantity + (userCoins?.vip || 0)
        };
        // Atualizar estado local (simulação)
        console.log('Moedas customizadas atualizadas via Stripe:', newCoins);
        setCustomQuantity(1);
      } else {
        // Atualizar moedas localmente para pacote normal
        const packageData = HIGHLIGHT_PACKAGES.find(pkg => pkg.id === selectedPackage);
        if (packageData) {
          const newCoins = {
            purchased: (userCoins?.purchased || 0) + packageData.coins,
            vip: userCoins?.vip || 0,
            total: (userCoins?.purchased || 0) + packageData.coins + (userCoins?.vip || 0)
          };
          // Atualizar estado local (simulação)
          console.log('Moedas atualizadas via Stripe:', newCoins);
        }
      }
    } else if (stripeType === 'vip') {
      // Ativar VIP
      console.log('VIP ativado via Stripe');
      // Atualizar estado local (simulação)
    }
    
    // Limpar estados
    setSelectedPackage(null);
    setIsVipPurchase(false);
  };

  // Callback de erro do Stripe
  const handleStripeError = (error: string) => {
    toast.error(error);
  };

  // Callback de cancelamento do Stripe
  const handleStripeCancel = () => {
    setShowStripeModal(false);
  };

  // Callback de sucesso do PIX
  const handlePixSuccess = (paymentData: any) => {
    toast.success('Pagamento PIX confirmado!');
    setShowPixModal(false);
    
    if (pixType === 'coins') {
      // Verificar se é compra customizada
      if (selectedPackage === 999) {
        const newCoins = {
          purchased: (userCoins?.purchased || 0) + customQuantity,
          vip: userCoins?.vip || 0,
          total: (userCoins?.purchased || 0) + customQuantity + (userCoins?.vip || 0)
        };
        // Atualizar estado local (simulação)
        console.log('Moedas customizadas atualizadas via PIX:', newCoins);
        setCustomQuantity(1);
      } else {
        // Atualizar moedas localmente para pacote normal
        const packageData = HIGHLIGHT_PACKAGES.find(pkg => pkg.id === selectedPackage);
        if (packageData) {
          const newCoins = {
            purchased: (userCoins?.purchased || 0) + packageData.coins,
            vip: userCoins?.vip || 0,
            total: (userCoins?.purchased || 0) + packageData.coins + (userCoins?.vip || 0)
          };
          // Atualizar estado local (simulação)
          console.log('Moedas atualizadas via PIX:', newCoins);
        }
      }
    } else if (pixType === 'vip') {
      // Ativar VIP
      console.log('VIP ativado via PIX');
      // Atualizar estado local (simulação)
    }
    
    // Limpar estados
    setSelectedPackage(null);
    setIsVipPurchase(false);
  };

  // Callback de erro do PIX
  const handlePixError = (error: string) => {
    toast.error(error);
  };

  // Callback de cancelamento do PIX
  const handlePixCancel = () => {
    setShowPixModal(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando informações VIP...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestão de Destaques e VIP</h1>
              <p className="text-gray-600 mt-2">Gerencie seus anúncios destacados e plano VIP</p>
            </div>
            {isVIP && (
              <div className="flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 px-4 py-2 rounded-full">
                <Crown className="w-5 h-5" />
                <span className="font-bold">VIP ATIVO</span>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', name: 'Visão Geral', icon: Eye },
                { id: 'highlight', name: 'Destacar Anúncios', icon: Star },
                { id: 'purchase', name: 'Comprar Moedas', icon: Coins },
                { id: 'vip', name: 'Plano VIP', icon: Crown }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Conteúdo das Tabs */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Saldo de Moedas */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Saldo de Moedas</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <Coins className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Moedas Compradas</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-900 mt-2">
                    {userCoins?.purchased || 0}
                  </p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <Crown className="w-5 h-5 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-900">Moedas VIP</span>
                  </div>
                  <p className="text-2xl font-bold text-yellow-900 mt-2">
                    {userCoins?.vip || 0}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-green-900">Total Disponível</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900 mt-2">
                    {userCoins?.total || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Anúncios Destacados */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Anúncios Destacados</h2>
              {highlightedAds.length === 0 ? (
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum anúncio destacado no momento</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {highlightedAds.map((highlight) => (
                    <div key={highlight.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          {highlight.images && highlight.images.length > 0 ? (
                            <img
                              src={highlight.adType === 'vehicle' ? getVehicleImageUrl(highlight.images[0]) : getPropertyImageUrl(highlight.images[0])}
                              alt={highlight.title}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <span className="text-gray-400 text-xs">Sem imagem</span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-medium text-gray-900">{highlight.title}</h3>
                            <HighlightBadge isHighlighted={highlight.isActive} size="sm" />
                          </div>
                          <p className="text-sm text-gray-500 mb-1">
                            {highlight.adType === 'vehicle' ? 'Veículo' : 
                             highlight.adType === 'real_estate' ? 'Imóvel' : 'Terreno'} • 
                            {formatPrice(highlight.price)}
                          </p>
                          <p className="text-xs text-gray-400">
                            Expira em: {new Date(highlight.expiresAt).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          highlight.coinUsed === 'vip' 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {highlight.coinUsed === 'vip' ? 'VIP' : 'Comprada'}
                        </span>
                        <button
                          onClick={() => handleRemoveHighlight(highlight.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'highlight' && (
          <div className="space-y-6">
            {/* Filtros */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Buscar anúncios..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex space-x-2">
                  {[
                    { value: 'all', label: 'Todos' },
                    { value: 'vehicle', label: 'Veículos' },
                    { value: 'real_estate', label: 'Imóveis' },
                    { value: 'land', label: 'Terrenos' }
                  ].map((category) => (
                    <button
                      key={category.value}
                      onClick={() => setSelectedCategory(category.value as any)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${
                        selectedCategory === category.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Lista de Anúncios */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Seus Anúncios</h2>
                {filteredAds.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum anúncio encontrado</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredAds.map((ad) => {
                      const isHighlighted = isAdHighlighted(ad.id, ad.type);
                      const highlight = getAdHighlight(ad.id, ad.type);
                      
                      return (
                        <div key={`${ad.type}-${ad.id}`} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                              {ad.images && ad.images.length > 0 ? (
                                <img
                                  src={ad.type === 'vehicle' ? getVehicleImageUrl(ad.images[0]) : getPropertyImageUrl(ad.images[0])}
                                  alt={ad.title}
                                  className="w-full h-full object-cover rounded-lg"
                                />
                              ) : (
                                <span className="text-gray-400 text-xs">Sem imagem</span>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <h3 className="font-medium text-gray-900">{ad.title}</h3>
                                <HighlightBadge isHighlighted={isHighlighted} isVIP={isVIP} size="sm" />
                              </div>
                              <p className="text-sm text-gray-500">
                                {ad.type === 'vehicle' ? 'Veículo' : 
                                 ad.type === 'real_estate' ? 'Imóvel' : 'Terreno'} • 
                                {formatPrice(ad.price)}
                              </p>
                              {highlight && (
                                <p className="text-xs text-gray-400">
                                  Expira em: {new Date(highlight.expiresAt).toLocaleDateString('pt-BR')}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {isHighlighted ? (
                              <button
                                onClick={() => highlight && handleRemoveHighlight(highlight.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                              >
                                Remover Destaque
                              </button>
                            ) : (
                              <button
                                onClick={() => handleHighlightClick(ad.id, ad.type)}
                                disabled={!userCoins || userCoins.total === 0}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                              >
                                Destacar
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'purchase' && (
          <div className="space-y-6">
            {/* Aviso sobre moedas */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800 mb-1">⚠️ Aviso Importante</h3>
                  <p className="text-sm text-yellow-700">
                    <strong>As moedas compradas são consumidas ao destacar anúncios e NÃO são reembolsadas</strong> caso o anúncio seja removido ou excluído antes do prazo de 30 dias. 
                    Certifique-se de que deseja destacar o anúncio antes de confirmar.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Comprar Moedas de Destaque</h2>
              
              {isVIP ? (
                // Para usuários VIP: apenas compra customizada
                <div className="text-center">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg p-6 text-yellow-900 mb-6">
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <Crown className="w-6 h-6" />
                      <h3 className="text-xl font-bold">Usuário VIP</h3>
                    </div>
                    <p className="text-yellow-800">
                      Como usuário VIP, você tem acesso ao preço especial de R$ 14,90 por moeda em qualquer quantidade!
                    </p>
                  </div>
                  
                  <div className="max-w-md mx-auto">
                    <div className="flex items-center space-x-4 mb-4">
                      <label className="text-sm font-medium text-gray-700">
                        Quantidade:
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={customQuantity}
                        onChange={(e) => setCustomQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      />
                      <span className="text-sm text-gray-600">
                        moeda{customQuantity > 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Preço por moeda:</span>
                        <span className="font-semibold text-gray-900">
                          {formatPrice(calculatePricePerCoin(customQuantity, isVIP))}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-lg">
                        <span className="font-semibold text-gray-900">Total:</span>
                        <span className="font-bold text-yellow-600">
                          {formatPrice(calculateTotalPrice(customQuantity, isVIP))}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={handleCustomPurchase}
                      className="w-full bg-yellow-500 text-yellow-900 py-3 px-4 rounded-lg font-medium hover:bg-yellow-600 transition-colors"
                    >
                      Comprar {customQuantity} Moeda{customQuantity > 1 ? 's' : ''} por {formatPrice(calculateTotalPrice(customQuantity, isVIP))}
                    </button>
                  </div>
                </div>
              ) : (
                // Para usuários não-VIP: pacotes normais + compra customizada
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {HIGHLIGHT_PACKAGES.map((pkg) => (
                      <div key={pkg.id} className={`relative border-2 rounded-lg p-6 ${
                        pkg.isPopular ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}>
                        {pkg.isPopular && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                              Mais Popular
                            </span>
                          </div>
                        )}
                        <div className="text-center">
                          <div className="text-3xl font-bold text-gray-900 mb-2">
                            {pkg.coins} {pkg.coins === 1 ? 'Moeda' : 'Moedas'}
                          </div>
                          <div className="text-2xl font-bold text-blue-600 mb-2">
                            {formatPrice(pkg.price)}
                          </div>
                          <div className="text-sm text-gray-500 mb-4">
                            {formatPrice(pkg.pricePerCoin)} por moeda
                          </div>
                          <button
                            onClick={() => handlePurchaseCoins(pkg.id)}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700"
                          >
                            Comprar Agora
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Seção de compra customizada para não-VIP */}
                  <div className="mt-8 p-6 bg-gray-50 rounded-lg">
                    <div className="text-center mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Comprar Mais de 5 Moedas
                      </h3>
                      <p className="text-sm text-gray-600">
                        Acima de 5 moedas, você paga apenas R$ 14,90 por moeda
                      </p>
                    </div>
                    
                    <div className="max-w-md mx-auto">
                      <div className="flex items-center space-x-4 mb-4">
                        <label className="text-sm font-medium text-gray-700">
                          Quantidade:
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={customQuantity}
                          onChange={(e) => setCustomQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-600">
                          moeda{customQuantity > 1 ? 's' : ''}
                        </span>
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600">Preço por moeda:</span>
                          <span className="font-semibold text-gray-900">
                            {formatPrice(calculatePricePerCoin(customQuantity, isVIP))}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-lg">
                          <span className="font-semibold text-gray-900">Total:</span>
                          <span className="font-bold text-blue-600">
                            {formatPrice(calculateTotalPrice(customQuantity, isVIP))}
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleCustomPurchase}
                        className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
                      >
                        Comprar {customQuantity} Moeda{customQuantity > 1 ? 's' : ''} por {formatPrice(calculateTotalPrice(customQuantity, isVIP))}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'vip' && (
          <div className="space-y-6">
            {/* Aviso sobre moedas VIP */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800 mb-1">⚠️ Aviso Importante</h3>
                  <p className="text-sm text-yellow-700">
                    <strong>As moedas VIP são consumidas ao destacar anúncios e NÃO são reembolsadas</strong> caso o anúncio seja removido ou excluído antes do prazo de 30 dias. 
                    As moedas VIP expiram mensalmente se não utilizadas.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Plano VIP</h2>
              <div className="max-w-2xl">
                {isVIP ? (
                  // Página de agradecimento para usuários VIP
                  <div className="text-center">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg p-8 text-yellow-900 mb-6">
                      <div className="flex items-center justify-center space-x-2 mb-4">
                        <Crown className="w-8 h-8" />
                        <h3 className="text-3xl font-bold">Obrigado por ser VIP! 🎉</h3>
                      </div>
                      <p className="text-yellow-800 text-lg mb-4">
                        Seu plano VIP está ativo e você está aproveitando todos os benefícios exclusivos!
                      </p>
                    </div>

                    {/* Informações do plano */}
                    <div className="bg-gray-50 rounded-lg p-6 mb-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Informações do seu Plano</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                        <div className="bg-white rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <Calendar className="w-5 h-5 text-blue-500" />
                            <span className="font-medium text-gray-700">Data de Expiração</span>
                          </div>
                          <p className="text-gray-600">
                            {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <Coins className="w-5 h-5 text-yellow-500" />
                            <span className="font-medium text-gray-700">Moedas VIP Disponíveis</span>
                          </div>
                          <p className="text-2xl font-bold text-yellow-600">
                            {userCoins?.vip || 0} moedas
                          </p>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <Star className="w-5 h-5 text-purple-500" />
                            <span className="font-medium text-gray-700">Selo Premium</span>
                          </div>
                          <p className="text-gray-600">Ativo em todos os seus anúncios</p>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-2">
                            <Zap className="w-5 h-5 text-green-500" />
                            <span className="font-medium text-gray-700">Preço Especial</span>
                          </div>
                          <p className="text-gray-600">R$ 14,90 por moeda adicional</p>
                        </div>
                      </div>
                    </div>

                    {/* Benefícios ativos */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                      <h4 className="text-lg font-semibold text-green-800 mb-4 flex items-center justify-center space-x-2">
                        <CheckCircle className="w-6 h-6" />
                        <span>Seus Benefícios Ativos</span>
                      </h4>
                      <ul className="space-y-3 text-left">
                        {VIP_PLAN.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-center space-x-3">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span className="text-gray-700">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Aviso sobre renovação */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <h5 className="font-medium text-blue-800 mb-1">Renovação do Plano VIP</h5>
                          <p className="text-sm text-blue-700">
                            <strong>Cartão de Crédito:</strong> Renovação automática em <strong>
                              {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')}
                            </strong>. Você receberá 5 novas moedas VIP mensais.
                          </p>
                          <p className="text-sm text-blue-700 mt-2">
                            <strong>PIX:</strong> Renovação manual. Você precisará renovar o plano manualmente antes da expiração.
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  // Página de compra para usuários não-VIP
                  <>
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg p-6 text-yellow-900">
                      <div className="flex items-center space-x-2 mb-4">
                        <Crown className="w-6 h-6" />
                        <h3 className="text-2xl font-bold">Plano VIP</h3>
                      </div>
                      <div className="text-3xl font-bold mb-2">
                        {formatPrice(VIP_PLAN.price)}/mês
                      </div>
                      <p className="text-yellow-800 mb-4">
                        {VIP_PLAN.coinsIncluded} moedas de destaque inclusas por mês
                      </p>
                    </div>
                    
                    <div className="mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Benefícios:</h4>
                      <ul className="space-y-2">
                        {VIP_PLAN.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-center space-x-2">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                            <span className="text-gray-700">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={handleSubscribeVIP}
                        className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 font-bold py-3 px-6 rounded-lg hover:from-yellow-500 hover:to-yellow-600"
                      >
                        Assinar Plano VIP
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal de Pagamento */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {isVipPurchase ? 'Escolher Método de Pagamento VIP' : 'Escolher Método de Pagamento'}
              </h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Método de Pagamento
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'credit_card', label: 'Cartão de Crédito', icon: CreditCard },
                    { value: 'pix', label: 'PIX', icon: Coins }
                  ].map((method) => (
                    <label key={method.value} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="text-blue-600"
                      />
                      <method.icon className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{method.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Instruções de teste */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h5 className="font-medium text-yellow-800 mb-2">Cartões de Teste</h5>
                    <div className="text-sm text-yellow-700 space-y-1">
                      <p><strong>Visa:</strong> 4242 4242 4242 4242</p>
                      <p><strong>Mastercard:</strong> 5555 5555 5555 4444</p>
                      <p><strong>CVV:</strong> Qualquer 3 dígitos | <strong>Data:</strong> Qualquer data futura</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={handlePayment}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700"
                >
                  Pagar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Confirmação para Destacar Anúncio */}
        {showHighlightConfirm && selectedAdForHighlight && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirmar Destaque</h3>
              
              <div className="mb-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                    {selectedAdForHighlight.images && selectedAdForHighlight.images.length > 0 ? (
                      <img
                        src={selectedAdForHighlight.type === 'vehicle' ? getVehicleImageUrl(selectedAdForHighlight.images[0]) : getPropertyImageUrl(selectedAdForHighlight.images[0])}
                        alt={selectedAdForHighlight.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-gray-400 text-xs">Sem imagem</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">{selectedAdForHighlight.title}</h4>
                    <p className="text-sm text-gray-500 mb-1">
                      {selectedAdForHighlight.type === 'vehicle' ? 'Veículo' : 
                       selectedAdForHighlight.type === 'real_estate' ? 'Imóvel' : 'Terreno'}
                    </p>
                    <p className="text-lg font-semibold text-blue-600">
                      {formatPrice(selectedAdForHighlight.price)}
                    </p>
                  </div>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Star className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h5 className="font-medium text-yellow-800 mb-1">Destacar Anúncio</h5>
                      <p className="text-sm text-yellow-700 mb-2">
                        Este anúncio será destacado por <strong>30 dias</strong> e aparecerá em posição de destaque na plataforma.
                      </p>
                      <p className="text-sm text-yellow-700 mb-2">
                        <strong>Custo:</strong> 1 moeda {isVIP && userCoins && userCoins.vip > 0 ? '(VIP)' : '(Comprada)'}
                      </p>
                      <p className="text-sm text-red-700 font-medium">
                        ⚠️ <strong>ATENÇÃO:</strong> A moeda será consumida e NÃO será reembolsada se o anúncio for removido antes do prazo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowHighlightConfirm(false);
                    setSelectedAdForHighlight(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleHighlightAd}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700"
                >
                  Confirmar Destaque
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal do Stripe */}
        {showStripeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pagamento Seguro</h3>
              <StripePayment
                amount={stripeAmount}
                description={stripeDescription}
                onSuccess={handleStripeSuccess}
                onError={handleStripeError}
                onCancel={handleStripeCancel}
              />
            </div>
          </div>
        )}

        {/* Modal do PIX */}
        {showPixModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pagamento PIX</h3>
              <PixPayment
                amount={pixAmount}
                description={pixDescription}
                onSuccess={handlePixSuccess}
                onError={handlePixError}
                onCancel={handlePixCancel}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
