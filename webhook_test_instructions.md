# Como Testar Webhooks do Stripe em Desenvolvimento

## Problema
O Stripe só envia webhooks para URLs públicas, não para localhost.

## Soluções

### Opção 1: Webhook.site (Mais Simples)
1. Acesse: https://webhook.site/
2. Copie a URL gerada (ex: https://webhook.site/abc123-def456)
3. No painel Stripe:
   - Vá para "Developers" → "Webhooks"
   - Clique em "Add endpoint"
   - URL: Cole a URL do webhook.site
   - Eventos: payment_intent.succeeded, payment_intent.payment_failed
4. Teste o pagamento
5. Veja os dados do webhook no webhook.site
6. Copie o payload e teste manualmente

### Opção 2: Ngrok (Mais Avançado)
1. Baixe ngrok: https://ngrok.com/download
2. Extraia e execute: `ngrok http 5000`
3. Copie a URL gerada (ex: https://abc123.ngrok.io)
4. Configure no Stripe: https://abc123.ngrok.io/api/vip/webhook
5. Teste normalmente

### Opção 3: Processamento Manual (Atual)
- Já implementado no código
- Frontend chama `/process-payment` automaticamente
- Funciona sem webhook para testes

## Recomendação
Use a **Opção 3** (atual) para desenvolvimento e teste.
Configure webhook real apenas em produção.
