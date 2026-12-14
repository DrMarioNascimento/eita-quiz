# Eita! — Um Quiz em Aliança

## Identidade — 14/12/2026

**Studio Dragon Games** — jogo independente, sem o selo Universo MOSAICO. **Criação e Desenvolvimento:** Prof. Mário César Nascimento, PhD.

## Novidade — 10 de dezembro de 2026

O **Mapa final da batalha** está disponível na tela principal após vitória ou derrota. Clique em **Ver mapa final** antes de reiniciar, fechar a sala ou sair da página.

- **Barras por rodada:** acertos, erros e quem ficou sem responder, em relação às pessoas que podiam jogar naquela rodada. A marca branca indica a meta. Abra uma pergunta para conferir as alternativas, o gabarito, a explicação e a fonte, quando disponíveis.
- **Radar por assunto:** aparece se houver de 3 a 8 assuntos com pelo menos duas perguntas que receberam alguma resposta válida. Mostra a proporção de acertos entre os envios válidos. Leia o radar junto com as barras: 100% entre poucos envios não significa que a turma inteira acertou.
- **Privacidade:** o mapa traz apenas totais da batalha atual, sem nomes, notas individuais, exportação ou histórico. Os totais ficam na memória da aba de quem conduz; o mapa não os grava no Firebase. As regras da batalha e o funcionamento de vida e energia não mudaram.

## Disponibilidade e novidades — 24 de outubro de 2026

**Testes públicos abertos**, nos três endereços oficiais: [Eita!](https://eita.drmarionascimento.com.br/), [Dragon Games](https://eita.dragongames.dev.br/) e [Firebase](https://eita-quiz.web.app/). Quem conduz usa qualquer conta Google; os participantes entram por código de sala, sem cadastro próprio.

O catálogo do autor e o da Dragon Games passam a refletir a abertura já registrada em 20 de outubro. Quiz em aliança, perguntas por planilha, chefões e ensaio local integram a experiência. A licença mantém a permissão específica de uso do jogo oficial em aulas, cursos e eventos gratuitos ou pagos; isso não libera cópia ou hospedagem do código.

[Ver todos os recursos públicos](https://www.drmarionascimento.com.br/#acesso-publico). O acesso respeita [LICENSE.md](LICENSE.md).

Quiz cooperativo de batalha contra um chefão, para aulas, cursos, palestras, treinamentos e encontros. A tela principal (TV ou projetor) mostra a pergunta, a vida do chefão e a energia do grupo; os participantes respondem pelo celular, sem instalar nada e sem criar conta.

## Situação atual — 20 de outubro de 2026

**Fase de testes abertos.** Qualquer pessoa pode usar o Eita! gratuitamente pelos endereços oficiais. Telas, regras e funcionalidades ainda podem mudar.

- Jogar: [eita.drmarionascimento.com.br](https://eita.drmarionascimento.com.br/) · também em [eita.dragongames.dev.br](https://eita.dragongames.dev.br/) e [eita-quiz.web.app](https://eita-quiz.web.app/)
- Manual de uso (PDF): [Eita-Manual-de-Uso-v1.5.pdf](https://eita.drmarionascimento.com.br/assets/manual/Eita-Manual-de-Uso-v1.5.pdf)
- Planilha-modelo de perguntas: [eita-modelo-perguntas.xlsx](https://eita.drmarionascimento.com.br/assets/eita-modelo-perguntas.xlsx)
- Sugestões e problemas: srzrn15m3@mozmail.com

**Development status:** open public testing. Free to use through the official addresses; rules, interfaces and features may change.

## Como funciona

1. **Perguntas:** quem conduz preenche a planilha-modelo (Excel, LibreOffice ou Google Planilhas) e a importa no jogo. A planilha é lida só no navegador e não vai para o servidor; ela sobrevive a recarregar a página e some ao fechar a aba. Sem planilha, há um banco de demonstração (Cardiovascular).
2. **Temas:** uma planilha pode ter vários temas; em cada partida, quem conduz marca de quais temas sortear.
3. **Sala:** abrir a sala exige uma conta Google (qualquer uma) e gera código de seis números e QR Code. Recarregar a página retoma a sala.
4. **Participantes:** entram por `aluno.html` com nome e animal, sem conta.
5. **Ensaio:** dá para experimentar sozinho, com participantes simulados, sem abrir sala.
6. **Batalha:** se o grupo bate a meta de acertos, golpeia o chefão; se não, o chefão ataca. Metas: Fácil (40%), Normal (mais da metade), Desafio (60%) e Difícil (80%). Morte súbita se os dois lados continuarem de pé.
7. **Modos:** individual cooperativo, esquadrões com vida compartilhada e esquadrões com vida por esquadrão.
8. **Privacidade:** ao encerrar a sala, nomes, animais e respostas são apagados do servidor. Uma sala que ficou aberta é apagada na próxima vez que a mesma pessoa abrir o Eita! no mesmo navegador (se foi aberta há mais de 6 horas). O projeto está no plano gratuito do Firebase, que não permite exclusão automática por TTL; o campo `expiresAt` continua gravado para quando houver plano pago.

Mário César Nascimento estuda **Game Design e desenvolvimento de jogos**. Este projeto acompanha esse percurso de formação e experimentação.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Tela principal (quem conduz a partida) |
| `aluno.html` / `student.js` | Entrada e respostas dos participantes |
| `app.js` | Regras da batalha, meta de acertos e controles |
| `mapa-final.js` / `mapa-final.css` | Resumo coletivo da batalha, barras por rodada e radar quando houver temas suficientes |
| `online.js` / `cloud.js` | Sala online (Firebase), retomada da sala e encerramento com exclusão dos dados |
| `planilha.js` | Importação da planilha, temas e banco da sessão |
| `ensaio.js` | Ensaio com participantes simulados |
| `menu.js` / `tela-cheia.js` | Menu lateral e tela cheia |
| `chefes.js` | Chefões, cenários, músicas e tempos dos efeitos |
| `animals.js` | Animais dos participantes e dos esquadrões |
| `cardio-bank.js` | Banco de demonstração (Cardiovascular) |
| `firestore.rules` | Regras de segurança da sala |
| `assets/manual/` | Manual de uso em PDF |
| `assets/eita-modelo-perguntas.xlsx` | Planilha-modelo |
| `assets/fonts/` | Fonte da marca (Nunito, SIL OFL) |

Firebase está ligado a este app. Não misturar com as salas de Dragon, Atividades Extras ou Learning-lab.

Arquivos com o sufixo `_SUBSTITUIDO_<data>` são versões anteriores guardadas no repositório; não entram na publicação.

## Próximos passos

- Novos chefões, criaturas fantasiosas de criação própria.

## Dragon Games

Eita! também integra o [catálogo Dragon Games](https://dragongames.dev.br/).
A associação ao catálogo não mistura o aplicativo ou suas salas Firebase com os
jogos de outros repositórios. Código e publicação continuam neste projeto.

## Projetos relacionados

- [Fisiologia Interativa](https://github.com/DrMarioNascimento/fisiologia-interativa) — simuladores de Fisiologia.
- [Atividades Extras](https://github.com/DrMarioNascimento/Atividades-Extras) — missões de equipe.
- [Fisiologia em Fuga](https://github.com/DrMarioNascimento/fisiologia-em-fuga) — escape rooms por unidade.

## Licença e uso

Uso gratuito pelos endereços oficiais durante a fase de testes abertos, em aulas, cursos, palestras e eventos. Repositório público não é licença aberta: código, arte e demais componentes não podem ser copiados, modificados ou hospedados em outro endereço sem autorização. Ver [LICENSE.md](LICENSE.md).

**Autor e titular:** Mário César Nascimento, PhD.  
Copyright © 2026. Todos os direitos reservados.

## Publicação no Firebase

Alterações integradas à branch `main` são publicadas automaticamente pelo workflow
`Publish Firebase Hosting`. Também é possível executar esse workflow manualmente
na aba Actions. Aguarde a execução terminar com sucesso antes de considerar o
site atualizado.

O pacote é preparado por `node scripts/prepare-hosting.cjs` na pasta `dist/`:
somente os arquivos do aplicativo e `assets/` entram na publicação (sem os backups
`_SUBSTITUIDO_`). Não publique a raiz do repositório, que contém Git e arquivos de
desenvolvimento.

Para publicar manualmente a versão aprovada:
`npx --yes firebase-tools@latest deploy --only hosting --project eita-quiz`.
O comando prepara o pacote automaticamente. Esta publicação altera apenas Hosting,
sem publicar regras ou alterar dados do Firestore.

**Regras do Firestore:** o workflow não publica `firestore.rules`. Sempre que o
arquivo mudar, publique as regras antes do commit do site (Console do Firebase →
Firestore → Regras, ou `firebase deploy --only firestore:rules`).

O acesso do workflow fica no segredo `FIREBASE_SERVICE_ACCOUNT_EITA_QUIZ` do
repositório. Nunca inclua credenciais em arquivos versionados ou em `assets/`.


### Abertura e tráfego da partida

- A abertura é opcional: **Assistir abertura** carrega o vídeo sob demanda; **Pular abertura** ou Escape leva à preparação. A escolha é lembrada durante a sessão quando o armazenamento está disponível; a indisponibilidade não bloqueia a entrada.
- Os vídeos dos chefões antecipam apenas metadados na preparação; o carregamento completo é solicitado ao iniciar a batalha.
- O cronômetro roda localmente. O Firestore recebe transições da partida e uma resposta por aluno por rodada, sem escritas por segundo.
- A entrada do aluno reutiliza a primeira notificação da sala, evitando uma leitura avulsa duplicada. A escuta e o cronômetro são liberados ao encerrar a sala ou sair da página; o retorno pelo histórico reconecta a escuta.
- Rodadas individuais omitem a lista redundante de grupos e nomes. As fases de apuração e resultado removem a pergunta do documento compartilhado. Gabarito e banco completo continuam no navegador docente até a divulgação do resultado atual.
- As escritas docentes seguem uma fila, evitando inversão entre resultado, pausa, reinício e próxima pergunta. A retomada preserva o contador de rodadas para não colidir com respostas anteriores.
- O aluno vê a alternativa escolhida durante o envio e uma confirmação após a gravação. O encerramento permite entrar em outra sala.

Verificação local: `node --test tests/*.test.*` e `node scripts/prepare-hosting.cjs`. Os testes cobrem abertura sem download, indisponibilidade de armazenamento, envio e falha de respostas, ciclo de conexão, conteúdo das rodadas e ordenação das escritas. Não substituem teste com uma turma real ou medição de tráfego em produção.

### Editor e verificação da conexão

**Banco de questões → Editar perguntas e tempos** abre campos separados para enunciado, alternativas, correta, tempo, explicação, tema e fonte. É possível navegar, adicionar, excluir e desfazer a última exclusão. **Aplicar alterações** atualiza o banco; **Cancelar** descarta o rascunho. Todos os temas são preservados e o banco editado permanece no armazenamento desta aba. O formato anterior continua em **Edição avançada em texto**.

**Entrada → Conexão da sala** mostra confirmações e seus tempos, além de permitir baixar um diagnóstico agregado sem conteúdo pessoal. A sala online tem limite de **60 participantes**, também indicado na interface. O ensaio suporta 60 participantes simulados. Detalhes e limites dos testes em [docs/VALIDACAO-2026-11-02.md](docs/VALIDACAO-2026-11-02.md); alterações das 24 questões revistas em [docs/REVISAO-BANCO.md](docs/REVISAO-BANCO.md).

**Conferir telas no formato de celular**, em Banco de questões, abre [a prévia responsiva](https://eita.dragongames.dev.br/previa.html). Ela mantém a aplicação real em quadros de 320, 390, 430, 768 ou 1024 px. Serve para revisar leitura e navegação; não substitui o teste no aparelho.
