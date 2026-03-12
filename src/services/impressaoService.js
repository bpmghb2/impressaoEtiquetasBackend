import path from "path";
import { fileURLToPath } from "url";
import { exec } from "child_process";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BARTENDER_EXE = `C:\\Program Files\\Seagull\\BarTender 11.8\\BarTend.exe`;
const PASTA_ETIQUETAS = path.resolve(__dirname, "..", "etiquetas");
//const NOME_IMPRESSORA = `\\\\192.168.0.135\\Argox OS-2140 PPLA`;
const NOME_IMPRESSORA = `\\\\192.168.1.35\\Argox OS-2140 PPLA`;

export function imprimirEtiquetaProduto(produto, quantidadeImpressao, modelo) {
  return new Promise((resolve, reject) => {
    let qtd = Number(quantidadeImpressao) || 0;
    let arquivoEtiqueta;

    if (modelo === "modelo1") {
      qtd = Math.ceil(qtd / 3) * 3;
      arquivoEtiqueta = "modelo01.btw";
    } else if (modelo === "modelo2") {
      arquivoEtiqueta = "modelo02.btw";
    } else {
      return reject(new Error(`Modelo de etiqueta inválido: ${modelo}`));
    }

    const caminhoEtiqueta = path.join(PASTA_ETIQUETAS, arquivoEtiqueta);
    const caminhoXml = path.join(PASTA_ETIQUETAS, "etiquetaProduto.xml");
    const nomeProdutoLimitado = (produto.NM_PRODUTO || "").substring(0, 40);

    const conteudoXml = `<?xml version="1.0" encoding="UTF-8"?>
        <ImpressaoEtiqueta>
          <Status>sucesso</Status>
          <Modelo>${modelo}</Modelo>
          <Produto>
            <CD_PRODUTO><![CDATA[${produto.CD_PRODUTO}]]></CD_PRODUTO>
            <NM_PRODUTO><![CDATA[${nomeProdutoLimitado}]]></NM_PRODUTO>
            <CD_REDUZIDO><![CDATA[${produto.CD_REDUZIDO}]]></CD_REDUZIDO>
          </Produto>
          <QuantidadeImpressao>${qtd}</QuantidadeImpressao>
          <ArquivoEtiqueta>${arquivoEtiqueta}</ArquivoEtiqueta>
          <Timestamp>${new Date().toISOString()}</Timestamp>
        </ImpressaoEtiqueta>`;

    // 1. Grava o XML antes de executar o BarTender
    try {
      fs.writeFileSync(caminhoXml, conteudoXml, "utf-8");
      console.log(`\n📄 XML gravado em: ${caminhoXml}`);
    } catch (err) {
      return reject(new Error("Erro ao gravar XML: " + err.message));
    }

    // 2. Monta e loga o comando BarTender
    // Ex: "C:\Program Files\Seagull\BarTender 11.8\BarTend.exe" /F="C:\ImpressaoEtiquetasBackend\backend\src\etiquetas\modelo01.btw" /PRN="\\192.168.0.135\Argox OS-2140 PPLA" /C=6 /P /X /MIN
    const comando =
      `"${BARTENDER_EXE}" ` +
      `/F="${caminhoEtiqueta}" ` +
      `/PRN="${NOME_IMPRESSORA}" ` +
      `/C=${qtd} ` +
      `/P /X /MIN`;

    console.log(`▶️  Executando BarTender:\n${comando}\n`);

    // 3. Executa o BarTender
    exec(comando, (error, stdout, stderr) => {
      if (error) {
        console.error("❌ Erro ao executar BarTender:", error.message);
        return reject(new Error("Erro ao executar BarTender: " + error.message));
      }
      const d = new Date();
      const dd = String(d.getDate()).padStart(2, "0");
      const MM = String(d.getMonth() + 1).padStart(2, "0");
      const aaaa = d.getFullYear();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const dataHora = `${dd}/${MM}/${aaaa} ${hh}:${mm}`;
      console.log(`✅ ${dataHora} — Impressão enviada com sucesso.`);
      resolve({ status: "sucesso" });
    });
  });
}
