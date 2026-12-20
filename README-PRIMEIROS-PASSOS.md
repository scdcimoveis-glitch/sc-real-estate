# SC Real Estate — pacote inicial para Website + CRM

Este pacote substitui a demonstração baseada em `localStorage` por uma primeira estrutura ligada ao Supabase. Inclui o website público, a área privada de CRM, o esquema SQL inicial e o apontamento do domínio `www.screalestate.pt`.

## O que está preparado

- Website público: `index.html`
- Página de empreendimentos: `empreendimentos.html`
- Formulários públicos preparados para inserir contactos na tabela `leads`
- Área privada: `crm/`
- Autenticação por email e palavra-passe via Supabase Auth
- Gestão inicial de contactos e imóveis
- Perfis `master` e `consultant`
- Regras RLS para separar contactos atribuídos, imóveis e informação pública
- `CNAME` configurado para `www.screalestate.pt`

## O que ainda NÃO está concluído

Este é um pacote de arranque técnico, não uma certificação de segurança nem uma plataforma pronta a receber dados reais sem configuração e testes. Antes de produção é necessário:
1. Criar as contas GitHub e Supabase e guardar os acessos em segurança.
2. Criar o projeto Supabase, executar e testar `supabase/schema.sql`.
3. Configurar a URL e a chave **publishable** em `js/supabase.js`.
4. Criar a conta Master e as contas dos consultores no Supabase Auth.
5. Configurar o domínio e validar HTTPS.
6. Completar e validar a Política de Privacidade, os dados legais e os contactos oficiais.
7. Testar permissões com uma conta Master e pelo menos duas contas de consultor.
8. Configurar SMTP de confiança, proteção anti-spam/CAPTCHA, cópias de segurança e monitorização antes de divulgar os formulários.

O CRM inicial tem autenticação, listagem de leads, alteração de estado, criação de imóveis e publicação/retirada de imóveis. Ainda não inclui atribuição de leads pela interface, gestão de equipa, upload de fotografias, histórico completo de alterações, automatizações, relatórios avançados ou assinatura eletrónica.

---

# PASSO A PASSO

## 1. Criar a conta GitHub

1. Abrir https://github.com/
2. Escolher **Sign up** e criar a conta com um email que controles.
3. Ativar autenticação de dois fatores (2FA).
4. Guardar os códigos de recuperação num local seguro.

Depois de criada a conta, criar um repositório chamado `sc-real-estate`. Para GitHub Free com GitHub Pages, escolher repositório **Public**. O conteúdo publicado pelo Pages fica acessível publicamente; não colocar documentos privados, dados de clientes, palavras-passe ou chaves secretas no repositório.

## 2. Criar o projeto Supabase

1. Abrir https://supabase.com/dashboard/ e criar conta.
2. Escolher **New project**.
3. Nome: `SC Real Estate`.
4. Escolher uma região da União Europeia adequada à localização dos titulares dos dados.
5. Criar uma palavra-passe forte para a base de dados e guardá-la num gestor de palavras-passe.
6. Esperar que o projeto fique pronto.

## 3. Criar as tabelas e as regras de segurança

1. No Supabase, abrir **SQL Editor**.
2. Escolher **New query**.
3. Abrir o ficheiro `supabase/schema.sql` deste pacote.
4. Copiar todo o conteúdo para o SQL Editor e executar.
5. Confirmar que as tabelas `profiles`, `properties` e `leads` foram criadas e que RLS está ativa.

Não desativar RLS para resolver erros de permissões. As políticas são parte essencial da segurança.

## 4. Criar o utilizador Master

1. No Supabase, abrir **Authentication > Users**.
2. Criar o utilizador principal com o email corporativo pretendido e uma palavra-passe forte.
3. Depois de criado, abrir **SQL Editor** e executar a instrução abaixo, substituindo o email pelo email exato da conta Master:

```sql
update public.profiles
set role = 'master'
where email = 'TEU-EMAIL-CORPORATIVO';
```

4. Confirmar que foi alterada uma linha.
5. Criar os restantes consultores em **Authentication > Users**. Por defeito, ficam com o perfil `consultant`.

Não existe uma palavra-passe de demonstração neste pacote. Cada utilizador deve ter uma conta individual.

## 5. Obter URL e chave pública do Supabase

1. Abrir o projeto Supabase.
2. Entrar em **Project Settings > API Keys** ou usar a janela **Connect** do projeto.
3. Copiar o **Project URL**.
4. Copiar a chave **Publishable** (`sb_publishable_...`).
5. Abrir `js/supabase.js` e substituir:
   - `COLOCAR_PROJECT_URL`
   - `COLOCAR_SB_PUBLISHABLE_KEY`

A chave publishable pode estar no frontend, desde que as políticas RLS estejam corretamente configuradas. **Nunca** colocar a chave `secret` (`sb_secret_...`) ou a antiga `service_role` no HTML, JavaScript, GitHub ou browser.

## 6. Configurar URLs de autenticação

No Supabase, abrir **Authentication > URL Configuration**:
- Site URL: `https://www.screalestate.pt`
- Adicionar aos Redirect URLs: `https://www.screalestate.pt/**`

Se for necessário testar antes do domínio estar ativo, adicionar também o endereço GitHub Pages temporário exato que o GitHub atribuir.

## 7. Publicar no GitHub Pages

1. No repositório `sc-real-estate`, escolher **Add file > Upload files**.
2. Carregar o conteúdo desta pasta (não carregar a pasta exterior como um nível extra).
3. Confirmar que `index.html`, `CNAME`, `css/`, `js/`, `crm/` e `supabase/` ficam na raiz do repositório.
4. Escolher **Commit changes**.
5. Abrir **Settings > Pages**.
6. Em **Build and deployment**, escolher **Deploy from a branch**.
7. Selecionar `main` e `/ (root)`, depois **Save**.
8. Aguardar a publicação. O GitHub Pages pode demorar alguns minutos a disponibilizar o site.

O ficheiro `CNAME` já indica `www.screalestate.pt`. O domínio também terá de ser configurado no painel do fornecedor onde foi registado.

## 8. Ligar www.screalestate.pt

No fornecedor onde compraste/geres o domínio:
1. Abrir a zona de DNS.
2. Criar um registo **CNAME**:
   - Nome/Host: `www`
   - Destino/Target: `NOME-DE-UTILIZADOR.github.io` (substituir pelo teu utilizador GitHub; sem `https://` e sem caminho).
3. Guardar e aguardar propagação DNS.
4. No GitHub, abrir **Settings > Pages > Custom domain** e confirmar `www.screalestate.pt`.
5. Quando a validação estiver concluída, ativar **Enforce HTTPS**.

Não alterar nem apagar os registos MX do email corporativo. Se já existe email associado ao domínio, preservar todos os registos MX e TXT atuais. A configuração do domínio raiz `screalestate.pt` para redirecionar para `www` é opcional e deve ser feita à parte.

## 9. Testes obrigatórios antes de abrir ao público

- Abrir o website em computador e telemóvel.
- Enviar um pedido de teste e confirmar que aparece no CRM.
- Confirmar que um visitante não consegue ler a tabela de leads.
- Entrar como Master e verificar o acesso global.
- Entrar como Consultor A e confirmar que não vê contactos do Consultor B.
- Tentar publicar um imóvel como consultor e confirmar que só consegue alterar os seus imóveis.
- Confirmar que a chave secret não aparece no código fonte, no repositório ou no browser.
- Verificar HTTPS e o domínio `www`.
- Remover dados de teste antes da entrada em produção.

## 10. Informação que falta validar

Antes da publicação comercial, substituir/confirmar:
- Denominação legal e NIPC da entidade responsável.
- Morada e email de contacto para privacidade.
- Número de licença AMI e informação legal aplicável. Não publicar um número ou estado de licença que não esteja confirmado.
- Telefone/WhatsApp oficial.
- Links oficiais de redes sociais.
- Política de Privacidade final, prazos de conservação e processos para exercício de direitos.
- Fotografias, descrições, preços e autorização para anunciar cada imóvel.

## Arquitetura

- GitHub: repositório do código.
- GitHub Pages: alojamento estático do website e da interface do CRM.
- Supabase: PostgreSQL, autenticação e API protegida por RLS.
- Domínio: `www.screalestate.pt`, gerido no fornecedor onde foi registado.

O GitHub Pages não é a base de dados nem o servidor do CRM. A aplicação só funciona com dados persistentes quando o projeto Supabase está corretamente configurado.
