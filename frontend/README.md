# JM Menu UI MVP (Retro Futuristic)

MVP visual da UI para o projeto `joystick-menu`, sem alterar o core em C.

## Como executar

Do diretório raiz do projeto:

```bash
cd frontend
python3 -m http.server 5173
```

Abra no navegador:

```text
http://127.0.0.1:5173
```

## O que este MVP cobre

- Lista de sistemas
- Biblioteca de ROMs com busca instantânea
- Painel de detalhes e capa simulada
- Barra de status
- Botões de `Launch` e `Live Cast` simulados
- Navegação por teclado

## Atalhos

- `↑` / `↓`: navegar ROMs
- `←` / `→`: trocar sistema
- `Enter`: launch simulado
- `L`: toggle live cast simulado
- `Esc`: limpar busca

## Próximo passo

Conectar `app.js` ao backend C via API local (`/api/systems`, `/api/roms`, `/api/launch`, `/api/live-cast/status`).
