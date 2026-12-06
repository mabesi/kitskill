# Handoff — kitskill rebuild

Use este arquivo ao abrir uma nova sessão sem o contexto anterior.

## Estado atual

- Working tree: scaffold do rebuild, sem `bin/`, `lib/`, `templates/`, `tests/`,
  `evals/`, `docs/` ou `project/`.
- Commit local: `b8812c6 refactor!: reset repository for kitskill rebuild`.
- `main` está **1 commit à frente** de `origin/main`; não foi feito push.
- Estado antigo preservado na branch local `archive/pre-rebuild-2026-12-06`
  (`453ae33`).
- npm publicado: `kitskill@0.2.2`; o `package.json` atual é **private**.
- `specs/` é material local (gitignored): especificação + 28 arquivos de referência.
- Graphify e `graph-client` foram removidos; não reintroduzir sem ganho medido.

## Leia primeiro

1. `AGENTS.md` — contrato do rebuild.
2. `specs/kitskill.md` — especificação do produto.
3. `specs/references/README.md` — índice das referências.
4. `specs/references/quality-evidence.md` — o que foi verificado e o que não claimar.
5. `specs/references/design/` — referências de design que a skill precisa carregar.

## Prompt para a nova sessão

Copie e cole:

```text
Estamos reconstruindo o kitskill do zero. Leia AGENTS.md, HANDOFF.md,
specs/kitskill.md, specs/references/README.md e
specs/references/quality-evidence.md antes de propor qualquer coisa.

Não escreva código ainda. Primeiro:
1. confirme o estado atual do repositório;
2. liste contradições, riscos e decisões abertas na especificação;
3. proponha o plano do M1 (router, instalador, memória, verify e scripts
   determinísticos) com critérios de aceitação e testes;
4. espere aprovação antes de implementar.

Regras: baseline é DeepSeek puro; nenhuma skill entra sem fixture e evidência;
custo é tokens contra packs, não dólares; sem grafo; sem telemetria; não publicar
nem fazer push sem aprovação explícita.
```

## Primeira tarefa recomendada

Revisar a especificação, não implementar. O agente deve:

- apontar onde a spec está ambígua ou contraditória;
- confirmar quais skills entram no primeiro release;
- propor fixtures mínimos por skill;
- propor o M1 com arquivos, testes e comandos.

## O que está pronto

- Especificação completa.
- Referências por assunto, incluindo design.
- Evidência histórica e lições.
- Protocolo do piloto individual.
- Scaffold npm/GitHub (README, AGENTS, LICENSE, SECURITY, CONTRIBUTING, workflows,
  imagens).

## O que não existe

- Código, testes, fixtures, CLI, instalador, skills.
- Documentação de produto nova.
- Pacote npm do rebuild.

## Decisões pendentes

- Versionar `specs/` no GitHub ou manter local.
- Pin exato do DeepSeek para os experimentos.
- Quais skills entram no primeiro release; todas precisam de evidência.
- Primeira frente de fixture: review, API, contexto ou design.
- Auditor de segurança determinístico: próprio ou externo.

## Cuidados

- `specs/` não está no git. Faça backup ou versione antes de trocar de máquina.
- Não delete a branch `archive/pre-rebuild-2026-12-06`.
- Não publique o `package.json` private.
- Não reintroduza uma skill sem fixture onde o DeepSeek puro falha.
