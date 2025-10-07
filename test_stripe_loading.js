// Teste de carregamento do Stripe
console.log('Testando carregamento do Stripe...');

// Verificar se o Stripe está disponível
if (typeof Stripe !== 'undefined') {
    console.log('✅ Stripe está disponível globalmente');
    
    try {
        const stripe = Stripe('pk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv');
        console.log('✅ Stripe inicializado com sucesso');
        console.log('Chave:', 'pk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv');
        console.log('Tamanho da chave:', 'pk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv'.length);
    } catch (error) {
        console.error('❌ Erro ao inicializar Stripe:', error);
    }
} else {
    console.error('❌ Stripe não está disponível globalmente');
}

// Verificar se o React Stripe está disponível
if (typeof window !== 'undefined' && window.ReactStripe) {
    console.log('✅ React Stripe está disponível');
} else {
    console.log('⚠️ React Stripe não está disponível globalmente');
}
