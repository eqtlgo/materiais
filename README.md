# SOLICITAÇÃO DE MATERIAIS

Aplicação em migração para arquitetura web compartilhada com autenticação Supabase e agente local Windows.

## Estrutura inicial
- `index.html`: login, verificação do agente e acesso administrativo.
- `assets/app.js`: autenticação Supabase e consulta do perfil.
- `assets/app.css`: identidade visual da tela de acesso.
- `assets/config.js.example`: configuração pública de conexão.

## Configuração
1. Copie `assets/config.js.example` para `assets/config.js`.
2. Informe a URL e a chave **Publishable** do Supabase.
3. Nunca coloque a chave `service_role` no navegador.
4. Publique em um host HTTPS.

## Limites desta etapa
A tela autentica usuários e consulta `public.user_profiles`, recusando perfis bloqueados. O acesso administrativo lista usuários em modo somente leitura. Criação, bloqueio e exclusão exigem Edge Functions com validação de administrador no servidor.

O agente Windows ainda não está implementado. O instalador permanece indisponível. As rotinas Flask originais ainda não foram migradas para a arquitetura agente + web.

## Segurança e dados
Não versionar `assets/config.js`, arquivos `.env`, chaves secretas, bancos SQLite, CSVs operacionais, históricos, logs, perfis do Edge ou dados de usuários. O código operacional e os dados locais devem permanecer no computador.