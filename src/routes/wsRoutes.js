import express from "express";
import { realizarConsultaOC, realizarConsultaChave, realizarConsultaProduto } from "../services/totvsService.js";

const router = express.Router();

/**
 * Consulta por OC
 */
router.get("/consultaOC", async (req, res) => {
  const { oc, filial } = req.query;

  try {
    const dados = await realizarConsultaOC(oc, filial);
    res.json(dados);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao consultar dados do TOTVS" });
  }
});

/**
 * Consulta por Chave NFE
 */
router.get("/consultarChave", async (req, res) => {
  const { chave } = req.query;

  if (!chave || chave.length !== 44) {
    return res.status(400).json({ erro: "Chave NFE inválida" });
  }

  try {
    const dados = await realizarConsultaChave(chave);
    res.json(dados);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao consultar dados do TOTVS por chave" });
  }
});

/**
 * Consulta por Produto (código reduzido)
 */
router.get("/consultaProduto", async (req, res) => {
  const { reduzido } = req.query;

  if (!reduzido || reduzido.trim().length === 0) {
    return res.status(400).json({ erro: "Código reduzido inválido" });
  }

  try {
    const dados = await realizarConsultaProduto(reduzido);
    res.json(dados);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao consultar produto no TOTVS" });
  }
});

export default router;
