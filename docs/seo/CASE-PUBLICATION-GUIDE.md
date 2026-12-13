# Guia de publicação de cases técnicos

O fluxo já existe no painel (`/admin/cases`) e no domínio (`src/lib/cases.ts`, `src/app/acoes/admin-cases.ts`). `publicarCase` consulta `impedimentoDoCase` e só publica com a autorização da clínica registrada como ato próprio (data e quem obteve).

## Para publicar um case

| Campo | Regra |
|---|---|
| Equipamento, marca/modelo | marca e modelo só se autorizado a citar |
| Sintoma relatado e contexto | sem nome de paciente, clínica (sem autorização), prontuário, número de série ou ordem de serviço |
| Diagnóstico e intervenção | resumo do que o técnico fez; sem passo a passo de reparo |
| Testes finais e resultado observado | só o que foi registrado |
| Autor e revisor | pessoas reais da equipe |
| Fotos/vídeos | reais, autorizados, sem paciente identificável nem documento visível |
| Autorização da clínica | obrigatória (`registrarAutorizacao`) |
| Limitação | "resultado individual; não é garantia para outros equipamentos" |

## Depois de publicar

- `/cases` passa a ser indexável e entra no sitemap e no `llms.txt`; o rodapé do site público ganha o link "Cases técnicos" (a etiqueta de cache `cases` é derrubada pela ação de publicação).
- Ligar o case à ficha do equipamento e ao artigo correspondente da Central Técnica.
- Opcional: avisar o Bing pelo IndexNow (`pnpm indexnow <url>`), depois de configurar a chave.

## Meta de produção (não é promessa)

3 cases em 30 dias, 7 em 60 e 12 em 90, **se houver** atendimentos com autorização e evidência. Nunca transformar rascunho ou exemplo em caso real.
