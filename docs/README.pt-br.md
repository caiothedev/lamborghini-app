# DOCUMENTAÇÃO - ᴘᴛ

Referência técnica das funcionalidades do web e da API usada pelo aplicativo mobile.

## Estrutura

| Caminho                 | Conteúdo                                                              |
| ----------------------- | --------------------------------------------------------------------- |
| `apps/web`              | App Next.js, schema do Prisma, server actions e a API mobile          |
| `apps/web/src/_lib`     | Services de domínio usados por páginas, server actions e rotas de API |
| `apps/web/e2e`          | Testes com Playwright                                                 |
| `apps/mobile`           | App Expo com expo-router                                              |
| `packages/catalog`      | Famílias, modelos e caminhos das imagens                              |
| `packages/translations` | Todos os textos visíveis, em `pt-BR` e `en-US`                        |
| `packages/validators`   | Schemas Zod compartilhados entre web e mobile                         |

As regras de negócio ficam nos services de `apps/web/src/_lib` (`appointments`, `dealerships`, `vehicles`, `events`, `auth`). Páginas, server actions e rotas de API apenas os chamam, então web e mobile seguem as mesmas regras.

## Variáveis de ambiente

| Variável              | Descrição                                                      |
| --------------------- | -------------------------------------------------------------- |
| `DATABASE_URL`        | Conexão com o PostgreSQL                                       |
| `NEXT_PUBLIC_APP_URL` | URL pública, usada na metadata e nos links enviados por e-mail |
| `AUTH_SECRET`         | Chave que cifra os segredos do 2FA. Obrigatória em produção    |

## Autenticação

- Sessões do web usam um cookie httpOnly. O app mobile envia `Authorization: Bearer <token>`. Os tokens são salvos como hash SHA-256.
- **Verificação de e-mail:** um link válido por 24 horas é enviado após o cadastro. Ele pode ser reenviado em `/home/profile` a cada 60 segundos. O link abre `/verify-email`, onde o usuário confirma.
- **Verificação em duas etapas (TOTP):** ativada em `/home/profile` com qualquer app autenticador (RFC 6238, 6 dígitos, 30 segundos). O segredo é cifrado com AES-256-GCM. A ativação gera 10 códigos de recuperação de uso único. Um código não pode ser usado duas vezes.
- Com o 2FA ativo, o login cria um desafio válido por 10 minutos com até 5 tentativas. O web pede o código em `/login/two-factor`.
- Em desenvolvimento, os e-mails são impressos no log do servidor.

## Agendamento de revisão

- Disponível de segunda a sexta, no horário de atendimento de cada concessionária, no fuso horário dela.
- Os agendamentos começam com 24 horas de antecedência e vão até 90 dias à frente.
- Cada horário recebe até 2 agendamentos, e um cliente não pode marcar o mesmo horário duas vezes.
- O cancelamento é permitido até 2 horas antes do horário marcado.

## API mobile

Caminho base: `/api/mobile`. Erros retornam `{ "error": { "formError"?, "fieldErrors"? } }` com chaves de tradução. Rotas marcadas com cadeado exigem o token Bearer.

| Método | Rota                                 | Descrição                                                          |
| ------ | ------------------------------------ | ------------------------------------------------------------------ |
| POST   | `/auth/register`                     | Cria a conta e retorna a sessão                                    |
| POST   | `/auth/login`                        | Retorna a sessão ou `{ twoFactorRequired, challengeToken }`        |
| POST   | `/auth/two-factor`                   | `{ challengeToken, code }` conclui um login com 2FA                |
| POST   | `/auth/forgot-password`              | Envia o link de redefinição de senha                               |
| GET    | `/auth/session` (cadeado)            | Usuário atual                                                      |
| POST   | `/auth/logout` (cadeado)             | Encerra a sessão                                                   |
| POST   | `/auth/verify-email` (cadeado)       | Reenvia o e-mail de verificação                                    |
| GET    | `/vehicles` (cadeado)                | Veículos do usuário                                                |
| GET    | `/vehicles/:id` (cadeado)            | Detalhes do veículo                                                |
| GET    | `/appointments` (cadeado)            | Agendamentos do usuário                                            |
| POST   | `/appointments` (cadeado)            | `{ dealershipId, serviceType, date, time, vehicleId?, notes? }`    |
| GET    | `/appointments/:id` (cadeado)        | Detalhes do agendamento                                            |
| POST   | `/appointments/:id/cancel` (cadeado) | Cancela o agendamento                                              |
| GET    | `/dealerships`                       | Filtros: `q`, `lat` e `lng` (ordena por distância), `service=1`    |
| GET    | `/dealerships/:id`                   | Detalhes da concessionária                                         |
| GET    | `/dealerships/:id/slots?date=`       | Horários livres de um dia (`YYYY-MM-DD`) e a janela de agendamento |
| GET    | `/events`                            | Próximos eventos                                                   |
| GET    | `/events/:id`                        | Detalhes do evento                                                 |

## Notificações no mobile

O app agenda lembretes locais com `expo-notifications`: um dia e duas horas antes de cada agendamento, e sete dias antes da próxima revisão de cada veículo. Os lembretes são recriados sempre que a tela inicial carrega e removidos ao sair da conta. O Expo Go não suporta push remoto no Android, por isso apenas notificações locais são usadas.

## Dados de demonstração

`npm run db:seed --workspace lamborghini-web` cria 8 concessionárias, 4 eventos e a conta `demo@lamborghini.dev` / `Lamborghini2026` com dois veículos. O seed pode rodar mais de uma vez.

by caiothedev<br />
#docs
