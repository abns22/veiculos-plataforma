# 🚀 Comandos para Deploy no PythonAnywhere

## 📋 1. PREPARAÇÃO LOCAL

### A. Backup do Banco de Dados MySQL

#### Windows (PowerShell):
```powershell
# Opção 1: Comando direto (funciona no seu sistema)
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqldump.exe" -u root -p12031994@lF --single-transaction --routines --triggers --add-drop-database --databases veiculos > backup_veiculos_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql

# Opção 2: Script Python (recomendado)
python backup_database.py

# Comprimir backup
Compress-Archive -Path "backup_veiculos_*.sql" -DestinationPath "backup_veiculos_$(Get-Date -Format 'yyyyMMdd_HHmmss').zip"
```

#### Linux/Mac:
```bash
# Comando direto
mysqldump -u root -p12031994@lF veiculos > backup_veiculos_$(date +%Y%m%d_%H%M%S).sql

# Com compressão
mysqldump -u root -p12031994@lF veiculos | gzip > backup_veiculos_$(date +%Y%m%d_%H%M%S).sql.gz
```

### B. Commit e Push para GitHub
```bash
# Adicionar todos os arquivos
git add .

# Commit com mensagem
git commit -m "feat: preparação para deploy no PythonAnywhere + banners mobile"

# Push para GitHub
git push origin main
```

## 📋 2. CONFIGURAÇÃO NO PYTHONANYWHERE

### A. Criar Conta e Configurar
1. Acesse: https://www.pythonanywhere.com/
2. Crie conta gratuita (ou paga para mais recursos)
3. Acesse o dashboard

### B. Configurar Banco de Dados MySQL
```bash
# No console do PythonAnywhere
mysql -u username -p
CREATE DATABASE veiculos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### C. Restaurar Backup
```bash
# Upload do arquivo backup via interface web ou console
# Depois restaurar:
mysql -u username -p veiculos < backup_veiculos_YYYYMMDD_HHMMSS.sql
```

### D. Configurar Variáveis de Ambiente
```bash
# No arquivo .env do PythonAnywhere
SECRET_KEY=seu-secret-key-super-seguro-aqui
JWT_SECRET_KEY=seu-jwt-secret-key-super-seguro-aqui
DATABASE_URL=mysql+pymysql://username:password@host:port/veiculos
FLASK_ENV=production
STRIPE_PUBLISHABLE_KEY=pk_test_51S8W9yBovXXucFcUWAXZCO43q7jQJCiYN79sVhpmMhKLCDYzjPTp2dBA4yAizQa7Us0xaMAehz5dv6CG21IsnYGN00PFUg0GlV
STRIPE_SECRET_KEY=sk_test_51S8W9yBovXXucFcUklSYFGnbzz5uo4af90gUttMaUlraEWrOVhBmoRiQKG8rdihWuaYsMb8MLuqBIJGE9PJiblZZ00Sr5X5ixv
```

## 📋 3. CONFIGURAÇÃO DO WEBHOOK STRIPE

### A. No Dashboard do Stripe
1. Acesse: https://dashboard.stripe.com/webhooks
2. Clique em "Add endpoint"
3. URL: `https://your-username.pythonanywhere.com/api/vip/webhook`
4. Eventos para escutar:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`

### B. Testar Webhook
```bash
# Usar Stripe CLI para testar localmente primeiro
stripe listen --forward-to localhost:5000/api/vip/webhook
```

## 📋 4. COMANDOS ÚTEIS

### A. Logs da Aplicação
```bash
# No PythonAnywhere
tail -f /var/log/your-username.pythonanywhere.com.error.log
```

### B. Reiniciar Aplicação
```bash
# Via interface web do PythonAnywhere
# Ou via console:
touch /var/www/your-username_pythonanywhere_com_wsgi.py
```

### C. Verificar Status
```bash
# Verificar se a aplicação está rodando
curl https://your-username.pythonanywhere.com/api/health
```

## 📋 5. CHECKLIST FINAL

- [ ] Backup do banco local feito
- [ ] Código commitado e enviado para GitHub
- [ ] Conta PythonAnywhere criada
- [ ] Banco MySQL criado no PythonAnywhere
- [ ] Backup restaurado no PythonAnywhere
- [ ] Variáveis de ambiente configuradas
- [ ] Aplicação deployada e funcionando
- [ ] Webhook do Stripe configurado
- [ ] Testes de pagamento realizados
- [ ] URLs atualizadas no código (substituir your-username)
