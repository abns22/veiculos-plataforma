// Teste do Stripe no React
import { loadStripe } from '@stripe/stripe-js';

console.log('Testando Stripe no React...');

const testStripe = async () => {
    try {
        console.log('Carregando Stripe...');
        const stripe = await loadStripe('pk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv');
        
        if (stripe) {
            console.log('✅ Stripe carregado com sucesso!');
            console.log('Stripe object:', stripe);
        } else {
            console.error('❌ Stripe retornou null');
        }
    } catch (error) {
        console.error('❌ Erro ao carregar Stripe:', error);
    }
};

testStripe();
