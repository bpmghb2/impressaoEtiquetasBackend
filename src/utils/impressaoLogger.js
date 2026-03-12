import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.resolve(__dirname, "..", "..", "logs");
const LOG_FILE = path.join(LOG_DIR, "impressoes.log");

const HEADER = "| STATUS    | CD_REDUZIDO | NM_PRODUTO                              | QTD  | DATA/HORA            |\n";
const SEPARATOR = "|-----------|-------------|-----------------------------------------|------|----------------------|\n";

function formatarDataHora() {
  const d = new Date();
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const ano = d.getFullYear();
  const hora = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dia}/${mes}/${ano} ${hora}:${min}`;
}

function padRight(str, len) {
  const s = (str || "").toString().substring(0, len);
  return s.padEnd(len);
}

/**
 * Registra uma impressão no arquivo impressoes.log
 * @param {"sucesso"|"erro"} status
 * @param {string} cdReduzido
 * @param {string} nmProduto
 * @param {number} quantidade
 */
export function registrarImpressao(status, cdReduzido, nmProduto, quantidade = 0) {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }

    const statusLabel = status === "sucesso" ? "[SUCESSO]" : "[ERRO]";
    const dataHora = formatarDataHora();
    const qtd = padRight(String(quantidade), 4);

    const cd = padRight(cdReduzido, 11);
    const nm = padRight(nmProduto, 39);

    const linha = `| ${padRight(statusLabel, 9)} | ${cd} | ${nm} | ${qtd} | ${dataHora} |\n`;

    const existe = fs.existsSync(LOG_FILE);
    if (!existe) {
      fs.writeFileSync(LOG_FILE, HEADER + SEPARATOR, "utf-8");
    }

    fs.appendFileSync(LOG_FILE, linha, "utf-8");
  } catch (err) {
    console.error("❌ Erro ao gravar impressoes.log:", err.message);
  }
}
