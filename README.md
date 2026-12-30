# Porto Neon Online (etapa 1)
## Publicar no GitHub Pages
1. Crie um repositório novo e extraia o ZIP.
2. Envie o CONTEÚDO da pasta (index.html na raiz).
3. Settings > Pages > Deploy from a branch > main / (root) > Save.
Teste local: `python3 -m http.server` e abra http://localhost:8000 (abrir o arquivo direto não funciona). Precisa de internet para baixar o Three.js.

## Controles
Celular: joystick, arrastar para a câmera, Correr, Agachar, Pular. PC: clique para capturar o mouse (Esc solta), WASD, Shift, Espaço, C.

## Implementado (ainda não testado em navegador)
Modelo masculino: modelos/athletic_man.glb (rig, Idle/Walk/Run). Feminino segue geométrico. No modelo, parte de baixo, estilos de cabelo (exceto Careca), barba e ajustes finos de rosto ainda não mudam nada. Confira a licença do modelo e das texturas antes de publicar.
Criador masculino/feminino, pele, altura, porte, ajustes de rosto, olhos, 6 cabelos, cavanhaque, 17 roupas em 7 categorias, vistas e zoom, confirmar/voltar, salvamento local, cenário com colisão, andar, correr, pular, agachar.

## Falta
Personagens e roupas realistas (hoje são formas geradas por código, com poucas variações de corte), animações capturadas, escalar e cobertura em paredes, mapa grande, veículos, pedestres, atividades e modo online.

## v1.3
Menu de interação (botão ☰ ou M), entrada caminhando, placa com nome/número (menu > Identificação), câmera automática. Testado só com simulação da lógica, não em navegador.


## Freemode (v19)
Personagem principal: modelos/freemode.glb, com 8 animações (js/freemode-anim.js). Soco: tecla F no PC. Sprint: Correr com o joystick no máximo (ou Shift). Athletic continua em Menu > Personagem. Ainda não testado em navegador.


## v25
Pausa (Esc ou botão), gráficos, sensibilidade, volume, botões personalizáveis (js/extras.js), mira central e saque da pistola.
