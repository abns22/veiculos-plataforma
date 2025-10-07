// Configuração do Stripe para o frontend
export const STRIPE_CONFIG = {
    // Chave pública do Stripe (pode ser exposta no frontend)
    publishableKey: 'pk_test_51S8W9yBovXXucFcUWAXZCO43q7jQJCiYN79sVhpmMhKLCDYzjPTp2dBA4yAizQa7Us0xaMAehz5dv6CG21IsnYGN00PFUg0GlV',
    
    // Configurações de pagamento
    currency: 'brl',
    country: 'BR',
    
    // Opções de pagamento disponíveis
    paymentMethods: ['card', 'pix'],
    
    // URLs da API
    apiUrl: 'http://localhost:5000/api/vip',
    
    // Configurações de teste
    testMode: true,
    
    // Cartões de teste do Stripe
    testCards: {
        visa: '4242424242424242',
        mastercard: '5555555555554444',
        amex: '378282246310005',
        pix: 'pix_test_123456789'
    }
};

// Função para inicializar o Stripe
export const initializeStripe = async () => {
    try {
        const { loadStripe } = await import('@stripe/stripe-js');
        return await loadStripe(STRIPE_CONFIG.publishableKey);
    } catch (error) {
        console.error('Erro ao carregar Stripe:', error);
        return null;
    }
};

// Função para criar Payment Intent
export const createPaymentIntent = async (type, data) => {
    try {
        const response = await fetch(`${STRIPE_CONFIG.apiUrl}/${type}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Erro na API');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Erro ao criar Payment Intent:', error);
        throw error;
    }
};

// Função para processar pagamento
export const processPayment = async (stripe, elements, clientSecret) => {
    try {
        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/payment-success`,
            },
        });
        
        if (error) {
            throw error;
        }
        
        return paymentIntent;
    } catch (error) {
        console.error('Erro ao processar pagamento:', error);
        throw error;
    }
};
