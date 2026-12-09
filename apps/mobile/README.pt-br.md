# LAMBORGHINI APP - ᴘᴛ

App Expo (React Native) com Expo Router. As telas ficam em `src/app` e cada arquivo ali vira uma rota.

## Navegação

| Grupo     | Rotas                      | Acesso                     |
| --------- | -------------------------- | -------------------------- |
| `(guest)` | `/`, `/login`, `/register` | Apenas usuários deslogados |
| `(app)`   | `/home`                    | Apenas usuários logados    |

O layout raiz usa `Stack.Protected`. Enquanto a sessão guardada é conferida, um indicador de carregamento é exibido. Depois disso, uma rota sem acesso leva o usuário para a primeira tela disponível.

by caiothedev<br />
#lamborghini #app #cars
