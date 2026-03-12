import axios from "axios";
import https from "https";
import { parseStringPromise } from "xml2js";
import { decode } from "html-entities";

/**
 
 * @param {string} oc - Número da OC (ex: "236")
 * @param {string} filial - Valor da filial ("1" = Matriz, "2" = Filial)
 * @param {string} chave - Chave NFE com 44 caracteres
 */
export async function realizarConsultaOC(oc = "", filial = "1") {
  const ocFormatada = oc.toString().padStart(9, "0");
  const parameters = `P_OC=${ocFormatada};P_FILIAL=${filial}`;

  const soapEnvelope = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tot="http://www.totvs.com/">
  <soapenv:Header/>
  <soapenv:Body>
    <tot:RealizarConsultaSQL>
      <tot:codSentenca>BPM.SUP.001</tot:codSentenca>
      <tot:codColigada>0</tot:codColigada>
      <tot:codSistema>T</tot:codSistema>
      <tot:codUsuario>${process.env.TOTVS_USER}</tot:codUsuario>
      <tot:parameters>${parameters}</tot:parameters>
    </tot:RealizarConsultaSQL>
  </soapenv:Body>
</soapenv:Envelope>`.trim();

  console.log("📤 SOAP enviado ao TOTVS:\n", soapEnvelope);

  const agent = new https.Agent({ rejectUnauthorized: false });


  console.log("URL de conexão:", process.env.TOTVS_WSURL);

  let response;
  try {
    response = await axios.post(
      process.env.TOTVS_WSURL,
      soapEnvelope,
      {
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          "SOAPAction": "http://www.totvs.com/IwsConsultaSQL/RealizarConsultaSQL",
        },
        auth: {
          username: process.env.TOTVS_USER,
          password: process.env.TOTVS_PASS,
        },
        timeout: 30000,
        httpsAgent: agent,
        responseType: "text",
        validateStatus: () => true,
      }
    );
  } catch (err) {
    console.error("❌ Erro na chamada axios:", err.message);
    throw err;
  }

  const xml = response?.data;
  
  if (!xml) {
    console.warn("⚠️ Nenhuma resposta do TOTVS");
    return [];
  }

  // === PARSE DO XML EXTERNO
  let envelope;
  try {
    const parsed = await parseStringPromise(xml, { explicitArray: false });
    envelope = parsed?.["s:Envelope"] || parsed?.["soap:Envelope"] || parsed?.Envelope || parsed;
  } catch (err) {
    console.error("❌ Erro ao parsear XML externo:", err.message);
    return [];
  }

  const cdataRaw =
    envelope?.["s:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.["soapenv:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.Body?.RealizarConsultaSQLResponse?.RealizarConsultaSQLResult;

  if (!cdataRaw) {
    console.warn("⚠️ Nenhum CDATA encontrado");
    return [];
  }

  const cdataXml = decode(cdataRaw);

  // === PARSE DO CDATA INTERNO
  let parsedCdata;
  try {
    parsedCdata = await parseStringPromise(cdataXml, { explicitArray: false });
  } catch (err) {
    console.error("❌ Erro ao parsear XML interno (CDATA):", err.message);
    return [];
  }

  const resultados = parsedCdata?.NewDataSet?.Resultado;

  const retornoFinal = Array.isArray(resultados)
    ? resultados
    : resultados ? [resultados] : [];

  console.log("✅ Dados extraídos:", retornoFinal);

  return retornoFinal;
}


export async function realizarConsultaProduto(reduzido = "") {
  const reduzidoFormatado = reduzido.toString().padStart(5, "0");
  const parameters = `P_CD_REDUZIDO=${reduzidoFormatado}`;

  const soapEnvelope = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tot="http://www.totvs.com/">
  <soapenv:Header/>
  <soapenv:Body>
    <tot:RealizarConsultaSQL>
      <tot:codSentenca>BPM.SUP.002</tot:codSentenca>
      <tot:codColigada>0</tot:codColigada>
      <tot:codSistema>T</tot:codSistema>
      <tot:codUsuario>${process.env.TOTVS_USER}</tot:codUsuario>
      <tot:parameters>${parameters}</tot:parameters>
    </tot:RealizarConsultaSQL>
  </soapenv:Body>
</soapenv:Envelope>`.trim();

  console.log("📤 SOAP enviado ao TOTVS (PRODUTO):\n", soapEnvelope);

  const agent = new https.Agent({ rejectUnauthorized: false });

  let response;
  try {
    response = await axios.post(
      process.env.TOTVS_WSURL,
      soapEnvelope,
      {
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          "SOAPAction": "http://www.totvs.com/IwsConsultaSQL/RealizarConsultaSQL",
        },
        auth: {
          username: process.env.TOTVS_USER,
          password: process.env.TOTVS_PASS,
        },
        timeout: 30000,
        httpsAgent: agent,
        responseType: "text",
        validateStatus: () => true,
      }
    );
  } catch (err) {
    console.error("❌ Erro na chamada axios:", err.message);
    throw err;
  }

  console.log(response.data)

  const xml = response?.data;
  if (!xml) { console.warn("⚠️ Nenhuma resposta do TOTVS"); return []; }

  let envelope;
  try {
    const parsed = await parseStringPromise(xml, { explicitArray: false });
    envelope = parsed?.["s:Envelope"] || parsed?.["soap:Envelope"] || parsed?.Envelope || parsed;
  } catch (err) {
    console.error("❌ Erro ao parsear XML externo:", err.message);
    return [];
  }

  const cdataRaw =
    envelope?.["s:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.["soapenv:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.Body?.RealizarConsultaSQLResponse?.RealizarConsultaSQLResult;

  if (!cdataRaw) { console.warn("⚠️ Nenhum CDATA encontrado"); return []; }

  const cdataXml = decode(cdataRaw);

  let parsedCdata;
  try {
    parsedCdata = await parseStringPromise(cdataXml, { explicitArray: false });
  } catch (err) {
    console.error("❌ Erro ao parsear XML interno (CDATA):", err.message);
    return [];
  }

  const resultados = parsedCdata?.NewDataSet?.Resultado;
  const retornoFinal = Array.isArray(resultados) ? resultados : resultados ? [resultados] : [];

  console.log("✅ Dados extraídos (PRODUTO):", retornoFinal);
  return retornoFinal;
}

export async function realizarConsultaChave(chave = "") {
  const parameters = `P_CHAVE=${chave}`; // 🔥 nome correto do parâmetro
  
  const soapEnvelope = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tot="http://www.totvs.com/">
  <soapenv:Header/>
  <soapenv:Body>
    <tot:RealizarConsultaSQL>
      <tot:codSentenca>BPM.SUP.003</tot:codSentenca>
      <tot:codColigada>0</tot:codColigada>
      <tot:codSistema>T</tot:codSistema>
      <tot:parameters>${parameters}</tot:parameters>
    </tot:RealizarConsultaSQL>
  </soapenv:Body>
</soapenv:Envelope>`.trim();

  console.log("📤 SOAP enviado ao TOTVS (CHAVE NFE):\n", soapEnvelope);

  const agent = new https.Agent({ rejectUnauthorized: false });

  let response;
  try {
    response = await axios.post(
      process.env.TOTVS_WSURL,
      soapEnvelope,
      {
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          "SOAPAction": "http://www.totvs.com/IwsConsultaSQL/RealizarConsultaSQL",
        },
        auth: {
          username: process.env.TOTVS_USER,
          password: process.env.TOTVS_PASS,
        },
        timeout: 30000,
        httpsAgent: agent,
        responseType: "text",
        validateStatus: () => true,
      }
    );
  } catch (err) {
    console.error("❌ Erro na chamada axios:", err.message);
    throw err;
  }

  const xml = response?.data;

  if (!xml) {
    console.warn("⚠️ Nenhuma resposta do TOTVS");
    return [];
  }

  // === PARSE DO XML EXTERNO
  let envelope;
  try {
    const parsed = await parseStringPromise(xml, { explicitArray: false });
    envelope =
      parsed?.["s:Envelope"] ||
      parsed?.["soap:Envelope"] ||
      parsed?.Envelope ||
      parsed;
  } catch (err) {
    console.error("❌ Erro ao parsear XML externo:", err.message);
    return [];
  }

  const cdataRaw =
    envelope?.["s:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.["soapenv:Body"]?.["RealizarConsultaSQLResponse"]?.["RealizarConsultaSQLResult"] ||
    envelope?.Body?.RealizarConsultaSQLResponse?.RealizarConsultaSQLResult;

  if (!cdataRaw) {
    console.warn("⚠️ Nenhum CDATA encontrado");
    return [];
  }

  const cdataXml = decode(cdataRaw);

  // === PARSE DO CDATA INTERNO
  let parsedCdata;
  try {
    parsedCdata = await parseStringPromise(cdataXml, { explicitArray: false });
  } catch (err) {
    console.error("❌ Erro ao parsear XML interno (CDATA):", err.message);
    return [];
  }

  const resultados = parsedCdata?.NewDataSet?.Resultado;

  const retornoFinal = Array.isArray(resultados)
    ? resultados
    : resultados
    ? [resultados]
    : [];

  console.log("✅ Dados extraídos (CHAVE NFE):", retornoFinal);

  return retornoFinal;
}