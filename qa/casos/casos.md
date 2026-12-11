# Casos de teste — módulo casos

## CT-CASOS-001 — Criar caso válido

Origem: `DOCUMENTACAO_USUARIO.md:180-209`, `CasoDeTesteController.java:72-98`, `CasoDeTeste.java:11-35`.

```gherkin
Dado que estou autenticado
Quando envio um caso válido para POST /api/casos
Então a resposta deve ser 200
E o status deve ser ATIVO
E o código deve seguir o padrão CT-xx
E os passos devem estar numerados de 1 a n
E a descrição Gherkin deve ser gerada
```

## CT-CASOS-002 — Nome obrigatório

Origem: `CasoDeTesteController.java:75-76`.

```gherkin
Quando envio nome ausente, vazio ou somente espaços
Então a API deve responder 400
E o corpo deve conter "Nome é obrigatório"
```

## CT-CASOS-003 — Código único após exclusão

Origem: `CasoDeTesteController.java:78-79`, `CasoDeTeste.java:14`.

```gherkin
Dado que criei os casos A e B
Quando excluo A e crio C
Então a criação deve responder 200
E o código de C não pode repetir o código de B
```

## CT-CASOS-004 — Buscar inexistente

Origem: `CasoDeTesteController.java:60-69`.

```gherkin
Quando busco um id que não existe
Então a API deve responder 404
```

## CT-CASOS-005 — Atualizar campos parciais e renumerar passos

Origem: `CasoDeTesteController.java:100-132`.

```gherkin
Dado que existe um caso
Quando atualizo apenas campos informados e uma nova lista de passos
Então somente os campos enviados devem mudar
E os passos devem ser renumerados iniciando em 1
```

## CT-CASOS-006 — Excluir e confirmar inexistência

Origem: `CasoDeTesteController.java:134-152`.

```gherkin
Dado que existe um caso próprio
Quando o excluo
Então a resposta deve ser 204
E uma busca subsequente deve responder 404
```

## CT-CASOS-007 — Filtros por busca e módulo ignorando caixa

Origem: `CasoDeTesteRepository.java:13-16`, `CasoDeTesteController.java:34-48`.

```gherkin
Dado que existem casos com nomes e módulos conhecidos
Quando filtro por busca ou módulo
Então os resultados devem respeitar ?busca= e ?modulo=
E a comparação deve ignorar maiúsculas e minúsculas
```

## CT-CASOS-008 — Descrição com 501 caracteres

Origem: `CasoDeTeste.java:25`.

```gherkin
Quando envio descrição com exatamente 501 caracteres
Então a API não deve responder 500
E deve aplicar validação de limite ou rejeitar de forma controlada
```

## CT-CASOS-009 — Isolamento entre usuários

Origem: `CasoDeTesteController.java:61-69`, `103-132`, `137-145`, `SecurityConfig.java:31-57`.

```gherkin
Dado que um usuário comum criou um caso
Quando o administrador tenta buscar ou atualizar esse caso
Então GET e PUT devem responder 404
Quando o administrador tenta excluí-lo
Então DELETE deve responder 403 ou 404
E o caso não pode ser alterado nem divulgado ao administrador
```
