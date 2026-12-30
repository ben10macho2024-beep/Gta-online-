# Chat com Supabase (dá para fazer pelo celular)

No navegador, se uma tela ficar cortada, peça "site para computador". Os nomes dos menus podem variar um pouco.

1. **Criar o projeto:** entre em supabase.com, crie a conta, toque em "New project", dê um nome, crie uma senha do banco (guarde-a) e escolha a região São Paulo.
2. **Login anônimo:** Authentication > Sign In / Providers > ative "Allow anonymous sign-ins" e salve.
3. **Só canais privados:** Realtime > Settings > desative "Allow public access" e salve.
4. **Banco:** SQL Editor > cole todo o arquivo supabase.sql > Run. Deve aparecer "Success".
5. **Credenciais:** toque em "Connect" no topo, ou em Project Settings > API Keys. Copie o Project URL e a Publishable key.
6. **No GitHub:** abra js/chat-config.js, toque no lápis, cole os dois valores entre as aspas e toque em "Commit changes".
7. **Testar:** espere o GitHub Pages atualizar, abra o jogo em dois aparelhos, toque em Começar e envie mensagens na mesma sala.

NUNCA use a "secret key" nem a "service_role" no site.

## Como funciona a segurança
- Receber exige login anônimo e um canal privado das salas Geral, Sala 2 ou Sala 3.
- Ninguém transmite direto. O envio passa por uma função no banco: até 120 caracteres e 1 mensagem a cada 2 segundos por conta.
- Quem abrir o site entra como jogador anônimo. O Supabase não sabe se a pessoa está mesmo jogando.
- Alguém pode criar várias contas anônimas. Não há moderação: não envie dados pessoais.
- Não há histórico no jogo: só aparecem mensagens enviadas enquanto você está conectado. O Supabase guarda uma cópia no banco por alguns dias.
