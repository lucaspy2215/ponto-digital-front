# Ponto Digital · Front-End

Aplicação web mobile-first para registro de ponto com validação de localização: o colaborador só consegue bater o ponto dentro da área autorizada da faculdade. Projeto acadêmico desenvolvido em equipe.

> Este repositório contém só o Front-End. Ele consome uma API REST mantida em repositório separado pelo time de Back-End.

## Telas

| Login | Registrar ponto | Comprovante |
|:---:|:---:|:---:|
| <img src="docs/prints/01-login.png" width="240" alt="Tela de login"> | <img src="docs/prints/03-registrar-ponto.png" width="240" alt="Registro de ponto com a localização capturada"> | <img src="docs/prints/05-comprovante.png" width="240" alt="Comprovante de uma batida"> |

| Acompanhar ajuste | RH: análise de ajustes | Admin: perímetro |
|:---:|:---:|:---:|
| <img src="docs/prints/07-ajuste-enviado.png" width="240" alt="Acompanhamento de uma solicitação de ajuste"> | <img src="docs/prints/09-rh-ajustes.png" width="240" alt="Análise de ajustes pelo RH"> | <img src="docs/prints/13-admin-perimetro.png" width="240" alt="Perímetro autorizado"> |

Os dados exibidos nas imagens são fictícios ou foram mascarados.

## Funcionalidades

- **Colaborador:** registra entrada e saída, consulta o histórico, abre o comprovante em PDF e solicita ajustes com anexo.
- **RH:** analisa, aprova ou rejeita ajustes, consulta registros e exporta relatório em CSV.
- **Administrador:** cadastra e desativa contas, redefine senhas e propõe novas versões do perímetro.

## Decisões técnicas

- **O servidor decide:** o app avisa quando a pessoa parece estar fora da área, mas quem aceita ou recusa a batida é a API.
- **Sem batida duplicada:** cada registro leva uma chave de idempotência, reaproveitada nas novas tentativas.
- **Sessão em cookie `httpOnly`:** o token não fica acessível ao JavaScript da página.
- **Rotas por perfil:** o `proxy.ts` direciona cada perfil às suas telas, e a API valida o acesso aos dados.
- **Falhas tratadas na tela:** sem internet, permissão de localização negada, GPS impreciso e fora da área têm mensagens próprias.

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4

## Como rodar

Requer Node.js 20.9 ou superior e a API em execução.

```bash
npm install
cp .env.example .env.local   # ajuste API_URL se necessário
npm run dev
```

Acesse http://localhost:3001. Sem a API, apenas a tela de login é exibida.

## Estrutura

```
src/
├── app/            rotas, Server Actions e downloads
├── components/     componentes de tela
│   └── ui/         componentes genéricos
├── lib/            acesso à API, sessão, rotas e regras compartilhadas
└── proxy.ts        proteção de rotas por perfil
```

## Autoria

- **Lucas Rocha:** desenvolvimento do Front-End
- **Mauricio Alves:** colaboração no Front-End
