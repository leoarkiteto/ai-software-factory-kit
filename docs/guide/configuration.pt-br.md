[English](configuration.md) · **Português (Brasil)**

# Configuração

Por repositório: `.factory/config.json`. Todas as seções são opcionais; valores omitidos vêm de `plugins/factory/core/defaults.json`. Schema: `plugins/factory/core/schemas/config.schema.json`. Contrato de referência: [configuration.md](../contracts/configuration.md) (em inglês).

Uma config precisa apenas da versão do schema mais o que você alterar:

```json
{
  "schemaVersion": 1,
  "validation": {
    "commands": { "lint": "npm run lint", "typecheck": "npm run typecheck", "test": "npm test", "build": "npm run build" }
  }
}
```

Confira com `factory-state config`. **Uma config inválida nunca é aplicada parcialmente.** A Factory reporta cada erro e usa os defaults, e um hook sinaliza o problema logo depois que você edita o arquivo.

## Alterações comuns

**Comandos de validação.** Sem eles, as verificações são reportadas como `skipped: not configured`, nunca como aprovadas.

```json
"validation": {
  "commands": { "format": "npx prettier --write {file}", "lint": "npm run lint", "test": "npm test", "build": null },
  "preReview": ["lint", "typecheck", "test"],
  "final": ["lint", "typecheck", "test", "build", "security"],
  "timeoutSeconds": 600
}
```

**Scanners de segurança.** `security` roda os seus scanners: auditoria de dependências, SAST, varredura de segredos. A Factory nunca escolhe um scanner por você, e o `init` só propõe um a partir de um script `security` no `package.json` ou de um alvo do Makefile. O comando precisa sair com código diferente de zero quando encontra algo. Ele está no `final` por padrão, então uma falha bloqueia a conclusão até você aceitar o risco. Acrescente-o ao `preReview` para os revisores receberem a saída dele.

```json
"validation": {
  "commands": { "security": "npm audit --audit-level=high && npx --no-install semgrep scan --error --config auto && gitleaks detect --no-banner" },
  "preReview": ["lint", "test", "security"]
}
```

**Modelos.** O `model` de um papel pode ser um tier (`reasoning`, `efficient`, `light`), um alias (`opus`, `sonnet`, `haiku`, `fable`) ou `null` (o padrão do próprio agente).

```json
"models": { "tiers": { "reasoning": "opus", "efficient": "sonnet", "light": "haiku" } },
"roles": { "qa-worker": { "model": "light" }, "devops-worker": { "enabled": false } }
```

**Effort.** O nível de effort de cada subagente depende do tipo do papel e do modo do workflow. Um papel pode sobrescrever o do seu tipo em qualquer modo, ou usar `effort: null` para ficar com o nível do arquivo do agente. Os níveis são `low`, `medium`, `high`, `xhigh` e `max`.

```json
"effort": {
  "worker":     { "quick": "low",    "standard": "medium", "full_spec": "high" },
  "researcher": { "quick": "low",    "standard": "medium", "full_spec": "medium" },
  "reviewer":   { "quick": "medium", "standard": "high",   "full_spec": "high" }
},
"roles": { "qa-worker": { "effort": { "standard": "high" } } }
```

O `design-worker` é um researcher, mas tem seu próprio mapa de effort nos defaults, porque ler um design é um trabalho diferente de ler documentação (e roda em outro modelo). Mude-o em `roles.design-worker.effort`, não em `effort.researcher`.

Uma task que roda de novo, depois de uma falha ou de um review que pediu mudanças, ganha um nível acima do nível do modo (`medium` vira `high`), uma vez só. Use `"execution": { "raiseEffortOnRetry": false }` para manter o mesmo nível.

O próprio orquestrador roda no effort da sua sessão (`/effort`). A variável de ambiente `CLAUDE_CODE_EFFORT_LEVEL` tem prioridade sobre todos os níveis acima.

**Classificação.**

```json
"classification": { "thresholds": { "standard": 5, "fullSpec": 12 }, "escalateToFullSpecWhenMax": ["architecturalImpact"], "confirmWithUser": "when_low_confidence" }
```

`confirmWithUser` aceita um destes:
- `always`;
- `never`;
- `when_not_quick`;
- `when_low_confidence`.

**Política de revisão.** Por modo, cada valor é `never`, `on_risk` (uma dimensão de risco teve nota 2) ou `always`.

```json
"review": {
  "maxIterations": 3,
  "code": { "quick": "on_risk", "standard": "always", "full_spec": "always" },
  "architecture": { "quick": "never", "standard": "on_risk", "full_spec": "always" },
  "requireIndependentReviewer": true
}
```

**Execução.**

```json
"execution": { "parallel": true, "maxConcurrentTasks": 3, "worktreeIsolation": "never", "maxTaskAttempts": 2, "raiseEffortOnRetry": true }
```

`worktreeIsolation` é `never` na v0.1: worktrees partem da base commitada e não enxergam pré-requisitos não commitados (ADR-0007).

**Provedores.**

```json
"discovery": { "provider": "grill-with-docs", "whenUnavailable": "ask" },
"specification": { "provider": "auto" }
```

- `whenUnavailable` é `ask`, `native` ou `stop`.
- `specification.provider` é `auto` (Spec Kit quando detectado, senão local), `spec-kit` ou `local`.

**Hooks e segurança.**

```json
"hooks": { "sessionResume": true, "commandGuard": true, "manifestValidation": true, "postEditFormat": false, "reportValidation": true, "contractInjection": true },
"security": {
  "protectedPaths": [".env", ".env.*", "**/*.pem", "**/*.key", "**/secrets/**", "**/credentials*"],
  "blockedCommands": ["^make\\s+release\\b"],
  "allowGitPush": false
}
```

- `protectedPaths` substitui a lista padrão; não a estende.
- `blockedCommands` aceita regexes, comparadas com cada comando simples.
- `postEditFormat` executa `validation.commands.format` após cada edição durante um workflow. `{file}` representa o caminho editado.
- `reportValidation` (ligado por padrão) confere o relatório final de cada worker e reviewer quando o subagente termina. Um relatório que o `factory-state` rejeitaria volta ao subagente uma vez, com os erros, para ele corrigir o JSON sem uma nova tentativa.
- `contractInjection` (ligado por padrão) entrega a cada worker e reviewer o seu contrato quando ele começa, para que não precise chamar `factory-state guide` antes.

Veja [segurança](security.pt-br.md) e o [contrato de hooks](../contracts/hooks.md) (em inglês).

**Artefatos.**

```json
"artifacts": { "commitWorkflows": false }
```

Com `false`, o `init` propõe ignorar `.factory/workflows/` no `.gitignore`.

## Regras de mesclagem

- Objetos são mesclados chave a chave.
- Arrays e escalares substituem o default. Por exemplo, definir `protectedPaths` substitui a lista padrão inteira.

Verificações semânticas:
- `fullSpec > standard`;
- todo papel habilitado tem um agente;
- pelo menos um revisor está habilitado;
- as listas de validação citam tipos conhecidos.
