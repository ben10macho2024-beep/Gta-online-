// Para criar novas roupas, acrescente itens em ROUPAS (modelo define o formato).
export const ROUPAS={
 cima:{Camisetas:[['Básica','camiseta',0x222428],['Branca','camiseta',0xe8e8e4],['Vinho','camiseta',0x8e2448]],
  Jaquetas:[['Couro','jaqueta',0x2b211c],['Jeans','jaqueta',0x3d6186],['Militar','jaqueta',0x52603a]],
  Moletons:[['Cinza','moletom',0x777b80],['Laranja','moletom',0xd5661f],['Azul','moletom',0x233f7a]]},
 baixo:{'Calças':[['Preta','calca',0x17181b],['Jeans','calca',0x34557d],['Cáqui','calca',0x9a825a]],
  Bermudas:[['Preta','bermuda',0x1b1d20],['Bege','bermuda',0xb59d76],['Verde','bermuda',0x3f5c45]]},
 pes:{'Tênis':[['Branco','tenis',0xf0f0ee],['Vermelho','tenis',0xb52d2d],['Preto','tenis',0x202124]],
  Sapatos:[['Preto','sapato',0x0e0e10],['Marrom','sapato',0x5a341c]]}};
export const CORES={pele:[0xf6d3bd,0xe8b693,0xcd9269,0xa96f49,0x7c4b30,0x4d2e20],cabelo:[0x17110e,0x4a2e1c,0x8b5a2b,0xd9b25f,0x9b9b9b,0xa3341f,0x4bb8c9,0xd94f9c],olhos:[0x4a2a12,0x6b7f3a,0x3f7fc0,0x7d8c94,0x151515]};
export const CABELOS=['Careca','Curto','Moicano','Longo','Coque','Black power'];
export const AJUSTES={corpo:[['altura','Altura',.9,1.1],['porte','Porte físico',.85,1.25]],rosto:[['rosto','Largura do rosto',.88,1.15],['olhos','Distância dos olhos',.8,1.2],['olhoT','Tamanho dos olhos',.75,1.35],['nariz','Tamanho do nariz',.6,1.6],['boca','Largura da boca',.7,1.4],['queixo','Queixo',.8,1.3]]};
export const PADRAO={sexo:'m',pele:0xe8b693,cabeloCor:0x4a2e1c,olhoCor:0x4a2a12,cabelo:'Curto',barba:false,altura:1,porte:1,rosto:1,olhos:1,olhoT:1,nariz:1,boca:1,queixo:1,cima:['Camisetas',0],baixo:['Calças',0],pes:['Tênis',0]};
