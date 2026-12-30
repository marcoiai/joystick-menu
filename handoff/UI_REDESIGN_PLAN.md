# UI Redesign Plan - C Core + React Frontend

## Objetivo
Separar o projeto em duas camadas:
- `Core em C`: regras, descoberta de ROMs, launch de emuladores, integracoes nativas.
- `Frontend em React`: interface moderna, navegacao, busca e feedback visual.

A meta e ganhar velocidade de evolucao da UI sem perder robustez e performance do nucleo atual.

## Decisao Arquitetural
### Recomendacao
Usar um backend local em C expondo API HTTP + eventos em tempo real, e um frontend React rodando em navegador Chromium.

### Por que esse caminho
- Mantem o que e critico em C (processos, filesystem, integracao nativa).
- React acelera iteracao de UI/UX.
- Evita acoplamento de UI com codigo SDL monolitico.
- Evita custo de Electron como padrao (melhor para maquina fanless).

## Topologia
- Processo 1: `joystick-core` (C)
  - Escaneia sistemas e ROMs
  - Faz filtros
  - Resolve capas
  - Inicia/paralisa emuladores
  - Publica estado e eventos

- Processo 2: `frontend` (React)
  - Renderiza listas/paineis
  - Envia comandos
  - Escuta eventos (launch status, live cast, erros)

## Contrato Inicial de API
### REST
- `GET /api/health`
- `GET /api/systems`
- `GET /api/roms?system=snes&query=mario`
- `POST /api/launch` body: `{ "system": "snes", "romPath": "..." }`
- `POST /api/live-cast/toggle`
- `GET /api/live-cast/status`

### Eventos (SSE ou WebSocket)
- `status.changed`
- `launch.started`
- `launch.finished`
- `livecast.changed`
- `scan.finished`

## Modelo de Dados (JSON)
### System
```json
{
  "id": "snes",
  "name": "Super Nintendo",
  "allowedExts": ["smc", "sfc", "zip"]
}
```

### ROM
```json
{
  "id": "sha1-or-path-hash",
  "name": "Super Mario World (USA)",
  "path": "./roms/snes/Super Mario World (USA).sfc",
  "coverUrl": "/api/covers/snes/super-mario-world.png"
}
```

## Estrutura de Pastas Proposta
- `core/`
  - `src/`
  - `include/`
  - `api/` (handlers HTTP)
  - `domain/` (roms, systems, launch, livecast)
- `frontend/`
  - `src/app/`
  - `src/features/systems/`
  - `src/features/roms/`
  - `src/features/livecast/`
  - `src/shared/ui/`
  - `src/shared/api/`
- `docs/`
  - `api-contract.md`

## UI React (MVP)
- Tela de Sistemas
- Tela de Biblioteca (ROMs)
- Busca instantanea
- Painel lateral com capa + detalhes
- Barra de status para launch/live cast
- Hints de controle (teclado e joystick)

## Input e Joystick
Opcoes:
- Opcao A (MVP rapido): frontend usa teclado/gamepad via browser API e envia comandos ao core.
- Opcao B (mais robusta): core captura joystick e expoe estado para frontend.

Recomendacao inicial: **Opcao A**, para reduzir complexidade no comeco.

## Estrategia de Migracao
## Fase 0 - Congelar contrato
- Definir contrato JSON e eventos.
- Criar `docs/api-contract.md`.

Criterio de aceite:
- Contrato revisado e fechado.

## Fase 1 - Extrair nucleo C
- Tirar logica de dominio de `joystick_menu.c` para `core/domain`.
- Manter um executavel legado SDL funcionando em paralelo.

Criterio de aceite:
- Core compila e executa launch/listagem por CLI.

## Fase 2 - Expor API local
- Implementar endpoints de systems/roms/launch/live-cast.
- Implementar stream de eventos.

Criterio de aceite:
- `curl` e cliente simples conseguem navegar e lancar ROM.

## Fase 3 - Subir frontend React
- Implementar UI principal consumindo API real.
- Integrar busca, selecao e launch.

Criterio de aceite:
- Fluxo completo no navegador: sistema -> ROM -> launch.

## Fase 4 - Refino de UX e performance
- Virtualizacao de listas grandes.
- Cache de capas no frontend.
- Estados de loading/erro/sucesso mais claros.

Criterio de aceite:
- Navegacao fluida e previsivel em biblioteca grande.

## Distribuicao e Execucao
- Dev:
  - `core`: roda em `127.0.0.1:<porta>`
  - `frontend`: Vite em `localhost:5173`
- Producao local:
  - frontend buildado estatico
  - core serve assets estaticos + API

## Riscos e Mitigacoes
- Risco: aumentar latencia percebida entre UI e core.
- Mitigacao: cache local, debounce de busca e eventos incrementais.

- Risco: divergencia de regras entre frontend e core.
- Mitigacao: regra sempre no core; frontend so apresenta.

- Risco: dois apps para orquestrar em dev.
- Mitigacao: script unico `start-dev` para subir ambos.

## Definition of Done
- Logica critica preservada em C.
- Frontend React cobre 100% do fluxo principal.
- API documentada e estavel.
- Joystick/teclado funcional no frontend.
- Sem dependencia obrigatoria de Electron.

## Branch de trabalho
- `ui-redesign-plan`
