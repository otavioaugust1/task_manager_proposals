// ============================================================================
// storage.ts
// ============================================================================
// 🔹 Módulo responsável por operações de upload e download em um storage remoto.
// 🔹 Ele utiliza um proxy de API (Forge API) que exige autenticação via Bearer Token.
// 🔹 Este utilitário é usado nos templates "Manus WebDev" para padronizar interações
//    com o armazenamento de arquivos (imagens, relatórios, anexos, etc.).
// ============================================================================

import { ENV } from './_core/env'; 
// Importa variáveis de ambiente centralizadas (Forge API URL e chave de acesso).

// ---------------------------------------------------------------------------
// 🔸 Tipo que define a configuração mínima de acesso ao storage remoto
// ---------------------------------------------------------------------------
type StorageConfig = { 
  baseUrl: string;   // URL base da API do serviço de armazenamento (proxy)
  apiKey: string;    // Chave de autenticação (Bearer token)
};

// ---------------------------------------------------------------------------
// 🔸 Função para recuperar e validar a configuração de acesso ao storage
// ---------------------------------------------------------------------------
function getStorageConfig(): StorageConfig {
  const baseUrl = ENV.forgeApiUrl; // Obtém a URL do serviço (ex: https://forge.manus.dev)
  const apiKey = ENV.forgeApiKey;  // Obtém a chave (token) do serviço

  // Validação: caso falte algum parâmetro, lança erro explicativo
  if (!baseUrl || !apiKey) {
    throw new Error(
      "Storage proxy credentials missing: set BUILT_IN_FORGE_API_URL and BUILT_IN_FORGE_API_KEY"
    );
  }

  // Remove barras duplas no final da URL (garante consistência)
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}

// ---------------------------------------------------------------------------
// 🔸 Monta a URL completa para upload de arquivos
// ---------------------------------------------------------------------------
// Exemplo final: https://forge.manus.dev/v1/storage/upload?path=uploads/imagem.png
function buildUploadUrl(baseUrl: string, relKey: string): URL {
  const url = new URL("v1/storage/upload", ensureTrailingSlash(baseUrl));
  url.searchParams.set("path", normalizeKey(relKey)); // Adiciona o caminho relativo do arquivo
  return url;
}

// ---------------------------------------------------------------------------
// 🔸 Gera a URL de download segura para um arquivo armazenado
// ---------------------------------------------------------------------------
// Faz uma requisição autenticada para a API de geração de links de download temporários
async function buildDownloadUrl(
  baseUrl: string,
  relKey: string,
  apiKey: string
): Promise<string> {
  const downloadApiUrl = new URL(
    "v1/storage/downloadUrl",
    ensureTrailingSlash(baseUrl)
  );
  downloadApiUrl.searchParams.set("path", normalizeKey(relKey));

  // Chama o endpoint remoto com autorização via Bearer token
  const response = await fetch(downloadApiUrl, {
    method: "GET",
    headers: buildAuthHeaders(apiKey),
  });

  // Retorna a URL de download (geralmente temporária)
  return (await response.json()).url;
}

// ---------------------------------------------------------------------------
// 🔸 Adiciona uma barra final a uma string, se ainda não existir
// ---------------------------------------------------------------------------
function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

// ---------------------------------------------------------------------------
// 🔸 Normaliza o caminho relativo, removendo barras duplas no início
// ---------------------------------------------------------------------------
function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

// ---------------------------------------------------------------------------
// 🔸 Converte dados binários ou texto em um FormData válido para upload via fetch
// ---------------------------------------------------------------------------
// Aceita Buffer, Uint8Array ou string (texto)
// Define o tipo MIME e o nome do arquivo
function toFormData(
  data: Buffer | Uint8Array | string,
  contentType: string,
  fileName: string
): FormData {
  const blob =
    typeof data === "string"
      ? new Blob([data], { type: contentType })
      : new Blob([data as any], { type: contentType });

  const form = new FormData();
  form.append("file", blob, fileName || "file");
  return form;
}

// ---------------------------------------------------------------------------
// 🔸 Cria cabeçalhos de autenticação com Bearer token
// ---------------------------------------------------------------------------
function buildAuthHeaders(apiKey: string): HeadersInit {
  return { Authorization: `Bearer ${apiKey}` };
}

// ---------------------------------------------------------------------------
// 🔸 Realiza o upload de um arquivo para o storage remoto
// ---------------------------------------------------------------------------
// • `relKey`: caminho relativo (ex: "uploads/proposta123.pdf")
// • `data`: conteúdo do arquivo (Buffer, texto, ou binário)
// • `contentType`: tipo MIME (ex: "application/pdf")
// ---------------------------------------------------------------------------
export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const { baseUrl, apiKey } = getStorageConfig(); // Recupera credenciais e base URL
  const key = normalizeKey(relKey);               // Normaliza caminho do arquivo
  const uploadUrl = buildUploadUrl(baseUrl, key); // Monta URL de upload
  const formData = toFormData(data, contentType, key.split("/").pop() ?? key);

  // Executa o POST de upload autenticado
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: buildAuthHeaders(apiKey),
    body: formData,
  });

  // Caso o upload falhe, lança um erro detalhado com status e mensagem da API
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(
      `Storage upload failed (${response.status} ${response.statusText}): ${message}`
    );
  }

  // Retorna o caminho armazenado e a URL pública (ou temporária)
  const url = (await response.json()).url;
  return { key, url };
}

// ---------------------------------------------------------------------------
// 🔸 Recupera a URL de download de um arquivo armazenado
// ---------------------------------------------------------------------------
// Retorna a chave normalizada e a URL segura para download
export async function storageGet(
  relKey: string
): Promise<{ key: string; url: string }> {
  const { baseUrl, apiKey } = getStorageConfig();
  const key = normalizeKey(relKey);

  return {
    key,
    url: await buildDownloadUrl(baseUrl, key, apiKey),
  };
}
