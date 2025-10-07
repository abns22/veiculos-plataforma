import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

// Chave pública do Stripe (teste)
const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 
  'pk_test_51S8W9yBovXXucFcUWAXZCO43q7jQJCiYN79sVhpmMhKLCDYzjPTp2dBA4yAizQa7Us0xaMAehz5dv6CG21IsnYGN00PFUg0GlV'
);

interface StripePaymentProps {
  amount: number;
  description: string;
  onSuccess: (paymentIntent: any) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

const PaymentForm: React.FC<StripePaymentProps> = ({
  amount,
  description,
  onSuccess,
  onError,
  onCancel
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Criar Payment Intent no backend
      const response = await fetch('http://localhost:5000/api/vip/purchase-coins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: amount,
          description: description
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao criar Payment Intent');
      }

      const { clientSecret } = await response.json();

      if (!clientSecret) {
        throw new Error('Erro ao criar Payment Intent');
      }

      // Confirmar pagamento com Stripe
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardNumberElement)!,
        }
      });

      if (error) {
        onError(error.message || 'Erro no pagamento');
      } else if (paymentIntent.status === 'succeeded') {
        // Processar pagamento no backend
        console.log('🔍 Pagamento bem-sucedido, processando...', paymentIntent);
        try {
          const processResponse = await fetch('http://localhost:5000/api/vip/process-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              payment_intent_id: paymentIntent.id
            })
          });

          console.log('🔍 Resposta do processamento:', processResponse.status, processResponse.statusText);

          if (processResponse.ok) {
            const result = await processResponse.json();
            console.log('✅ Pagamento processado com sucesso:', result);
            onSuccess(paymentIntent);
          } else {
            const errorData = await processResponse.json();
            console.error('❌ Erro ao processar pagamento:', errorData);
            onError(errorData.error || 'Erro ao processar pagamento');
          }
        } catch (processError) {
          console.error('❌ Erro ao processar pagamento:', processError);
          onError('Erro ao processar pagamento no servidor');
        }
      }
    } catch (error: any) {
      onError(error.message || 'Erro no processamento do pagamento');
    } finally {
      setIsProcessing(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          <h3 className="font-medium text-blue-800">Pagamento com Cartão</h3>
        </div>
        <p className="text-sm text-blue-700">
          Valor: <strong>R$ {amount.toFixed(2)}</strong>
        </p>
        <p className="text-sm text-blue-700">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {/* Número do Cartão - Campo Principal */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Número do Cartão
          </label>
          <div className="border border-gray-300 rounded-lg p-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
            <CardNumberElement 
              options={{
                ...cardElementOptions,
                placeholder: '1234 5678 9012 3456'
              }}
            />
          </div>
        </div>

        {/* Nome no Cartão - Campo Secundário */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nome no Cartão
          </label>
          <input
            type="text"
            placeholder="João Silva"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Vencimento e CVV - Campos Terciários */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vencimento
            </label>
            <div className="border border-gray-300 rounded-lg p-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <CardExpiryElement 
                options={{
                  ...cardElementOptions,
                  placeholder: 'MM/AA'
                }}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CVV
            </label>
            <div className="border border-gray-300 rounded-lg p-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <CardCvcElement 
                options={{
                  ...cardElementOptions,
                  placeholder: '123'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Instruções de teste */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-800 mb-2">Cartões de Teste</h4>
            <div className="text-sm text-yellow-700 space-y-1">
              <p><strong>Visa:</strong> 4242 4242 4242 4242</p>
              <p><strong>Mastercard:</strong> 5555 5555 5555 4444</p>
              <p><strong>CVV:</strong> Qualquer 3 dígitos | <strong>Data:</strong> Qualquer data futura</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-800 mb-1">Informações de Segurança</h4>
            <p className="text-sm text-blue-700">
              Seus dados são processados de forma segura pelo Stripe. 
              Não armazenamos informações do seu cartão.
            </p>
          </div>
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-400 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Processando...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Pagar R$ {amount.toFixed(2)}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export const StripePayment: React.FC<StripePaymentProps> = (props) => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm {...props} />
    </Elements>
  );
};
