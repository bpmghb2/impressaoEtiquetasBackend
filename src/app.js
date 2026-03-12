import express from "express";
import path from "path";
import os from "os";
import { fileURLToPath } from "url";
import wsRoutes from "./routes/wsRoutes.js";
import impressaoRoutes from "./routes/impressaoRoutes.js";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});
app.use(express.json());

app.use("/api", wsRoutes);
app.use("/api", impressaoRoutes);

if (!process.env.TOTVS_WSURL) {
  console.warn("⚠️ TOTVS_WSURL não definido no .env — consultas TOTVS falharão. Verifique backend/.env");
}
console.log("URL de conexão TOTVS:", process.env.TOTVS_WSURL || "(não definida)");
if (!process.env.BACKEND_IMPRESSAO_URL) {
  console.warn("⚠️ BACKEND_IMPRESSAO_URL não definido — impressão falhará. Adicione no backend/.env: BACKEND_IMPRESSAO_URL=http://srv-leben:4000");
} else {
  console.log("Impressão repassada para:", process.env.BACKEND_IMPRESSAO_URL);
}

const PORT = process.env.PORT || 4000;
const HOST = os.hostname();
app.listen(PORT, () => {
    console.log(`Backend rodando em http://${HOST}:${PORT}`);
});




