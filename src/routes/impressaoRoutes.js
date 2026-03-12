import express from "express";
import { imprimirEtiquetaProduto } from "../services/impressaoService.js";
import { registrarImpressao } from "../utils/impressaoLogger.js";

const router = express.Router();

/**
 * POST /api/imprimir-item
 * Body esperado:
 * {
 *   "modelo": "modelo1", // 👈 agora incluído
 *   "produto": {
 *     "CD_PRODUTO": "...",
 *     "NM_PRODUTO": "...",
 *     "CD_REDUZIDO": "..."
 *   },
 *   "quantidadeImpressao": 3
 * }
 */
router.post("/imprimir-item", async (req, res) => {
  try {
    const { modelo, produto, quantidadeImpressao } = req.body;

    // Validação defensiva
    if (
      !modelo || // 👈 validação do modelo
      !produto ||
      !produto.NM_PRODUTO ||
      !produto.CD_REDUZIDO ||
      !quantidadeImpressao
    ) {
      return res.status(400).json({
        sucesso: false,
        erro: "Payload inválido. Informe modelo, produto e quantidadeImpressao."
      });
    }

    await imprimirEtiquetaProduto(produto, quantidadeImpressao, modelo);

    registrarImpressao("sucesso", produto.CD_REDUZIDO, produto.NM_PRODUTO, quantidadeImpressao);
    res.json({ sucesso: true });
  } catch (err) {
    registrarImpressao("erro", produto?.CD_REDUZIDO || "-", produto?.NM_PRODUTO || "-", quantidadeImpressao ?? 0);
    console.error("❌ Erro na rota de impressão:", err);
    res.status(500).json({
      sucesso: false,
      erro: err.message
    });
  }
});

export default router;
