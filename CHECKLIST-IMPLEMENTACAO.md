# Checklist de implementação SC Real Estate

## Contas
- [ ] Criar conta GitHub e ativar 2FA
- [ ] Confirmar que o domínio `screalestate.pt` está registado e quem gere o DNS
- [ ] Criar conta Supabase e projeto em região UE

## Supabase
- [ ] Executar `supabase/schema.sql`
- [ ] Criar conta Master em Authentication > Users
- [ ] Promover a conta Master com o SQL indicado no README
- [ ] Criar utilizadores individuais para consultores
- [ ] Copiar Project URL e chave publishable para `js/supabase.js`
- [ ] Configurar Site URL e Redirect URLs
- [ ] Testar RLS com Master e dois consultores

## GitHub / domínio
- [ ] Criar repositório público `sc-real-estate`
- [ ] Carregar o conteúdo da pasta do pacote para a raiz do repositório
- [ ] Ativar Pages a partir de `main` / root
- [ ] Configurar CNAME DNS `www` para `<utilizador>.github.io`
- [ ] Confirmar domínio personalizado e ativar HTTPS

## Antes de produção
- [ ] Completar a Política de Privacidade
- [ ] Confirmar dados legais e licença AMI
- [ ] Substituir contactos e links provisórios por canais oficiais
- [ ] Adicionar proteção anti-spam/CAPTCHA e SMTP
- [ ] Configurar backups e monitorização
- [ ] Executar testes de acesso e formulários
- [ ] Apagar todos os registos de teste
