# Orientações para o servidor de impressão (srv-leben:4000)

Este documento descreve como o backend principal envia os dados para o servidor de impressão. O srv-leben:4000 deve expor a API abaixo para receber e processar as impressões de etiquetas.

---

## Endpoint a implementar

| Método | URL |
|--------|-----|
| **POST** | `http://srv-leben:4000/api/imprimir-item` |

---

## Cabeçalhos da requisição

O cliente envia:

- **Content-Type:** `application/json`
- **Body:** JSON (ver abaixo)

---

## Corpo da requisição (JSON)

O backend envia um único objeto JSON com três propriedades:

```json
{
  "modelo": "modelo1",
  "produto": {
    "CD_PRODUTO": "01.00000001.013.0000164",
    "NM_PRODUTO": "BARRA REDONDA SAE 1045 3.4 X 6M",
    "CD_REDUZIDO": "06692"
  },
  "quantidadeImpressao": 6
}
```

### Descrição dos campos

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| **modelo** | string | Sim | Identificador do modelo de etiqueta. Valores enviados: `"modelo1"` ou `"modelo2"`. No modelo1, a quantidade é ajustada para múltiplo de 3 no frontend. |
| **produto** | objeto | Sim | Dados do produto para impressão na etiqueta. |
| **produto.CD_PRODUTO** | string | Não* | Código completo do produto. |
| **produto.NM_PRODUTO** | string | Sim | Nome/descrição do produto. |
| **produto.CD_REDUZIDO** | string | Sim | Código reduzido do produto. |
| **quantidadeImpressao** | number | Sim | Número de etiquetas a imprimir (ex.: 3, 6, 9). |

\* O backend principal valida apenas `NM_PRODUTO` e `CD_REDUZIDO`; `CD_PRODUTO` é enviado quando disponível no frontend.

---

## Resposta esperada

### Sucesso (200)

```json
{
  "sucesso": true
}
```

Qualquer objeto JSON com status HTTP 2xx será aceito. O cliente não exige campos específicos além de não indicar erro.

### Erro (4xx ou 5xx)

Para que a mensagem chegue ao usuário, o servidor de impressão deve responder com JSON no formato:

```json
{
  "sucesso": false,
  "erro": "Texto da mensagem de erro"
}
```

O cliente repassa o valor de `erro` para o frontend. Recomenda-se usar **status HTTP 500** para falhas na impressão e **400** para payload inválido.

---

## Exemplo de requisição (curl)

```bash
curl -X POST http://srv-leben:4000/api/imprimir-item \
  -H "Content-Type: application/json" \
  -d '{
    "modelo": "modelo1",
    "produto": {
      "CD_PRODUTO": "01.00000001.013.0000164",
      "NM_PRODUTO": "BARRA REDONDA SAE 1045 3.4 X 6M",
      "CD_REDUZIDO": "06692"
    },
    "quantidadeImpressao": 6
  }'
```

---

## Timeout

O cliente usa **timeout de 30 segundos**. Se o srv-leben:4000 demorar mais que isso para responder, a requisição será cancelada e o usuário verá erro de timeout.

---

## Resumo para implementação no srv-leben:4000

1. Expor **POST** em `/api/imprimir-item`.
2. Ler do body: `modelo`, `produto` (com `CD_PRODUTO`, `NM_PRODUTO`, `CD_REDUZIDO`), `quantidadeImpressao`.
3. Executar a impressão (BarTender, .bat, etc.) com esses dados.
4. Em sucesso: responder com status 200 e, por exemplo, `{ "sucesso": true }`.
5. Em erro: responder com status 4xx/5xx e `{ "sucesso": false, "erro": "mensagem" }`.
