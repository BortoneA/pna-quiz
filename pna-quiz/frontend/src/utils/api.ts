export const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    const { hostname, protocol } = window.location;
    // Em túnel HTTPS (ex: trycloudflare.com) não existe porta 3001 exposta
    if (protocol === 'https:') {
      return '';
    }
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `http://${hostname}:3001`;
    }
  }
  return 'http://localhost:3001';
};

export const getStoredGeminiApiKey = (): string => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('gemini_api_key') || '';
  }
  return '';
};

export const setStoredGeminiApiKey = (key: string): void => {
  if (typeof window !== 'undefined') {
    if (key.trim()) {
      localStorage.setItem('gemini_api_key', key.trim());
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  }
};

export async function apiFetch<T>(endpoint: string, options?: RequestInit, retries = 1): Promise<T> {
  const baseUrl = getApiUrl();
  if (!baseUrl && typeof window !== 'undefined' && window.location.protocol === 'https:') {
    throw new Error('Backend local indisponível em modo túnel HTTPS; usando fallback em nuvem.');
  }

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;
  
  const storedKey = getStoredGeminiApiKey();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(storedKey ? { 'x-gemini-key': storedKey } : {}),
    ...((options?.headers as Record<string, string>) || {}),
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro na chamada à API: ${response.status}`);
      }

      return await response.json() as Promise<T>;
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (attempt < retries && (err.name === 'TypeError' || err.name === 'AbortError' || err.message?.includes('fetch'))) {
        await new Promise((res) => setTimeout(res, 300));
        continue;
      }

      if (err.name === 'TypeError' || err.name === 'AbortError' || err.message?.includes('fetch')) {
        throw new Error(`Não foi possível conectar à API (${baseUrl}). Verifique a conexão com o servidor.`);
      }
      throw err;
    }
  }

  throw new Error('Erro inesperado na chamada da API.');
}

// Helpers para Inteligência Artificial
export const getStoredGeminiModel = (): string => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('gemini_model') || 'gemini-3.1-flash-lite';
  }
  return 'gemini-3.1-flash-lite';
};

export const setStoredGeminiModel = (model: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gemini_model', model.trim());
  }
};

export interface OrtografiaResponse {
  enunciadoOriginal: string;
  enunciadoCorrigido: string;
  alteracoesRealizadas: string[];
}

export interface ExplicacaoResponse {
  grandeArea: string;
  subarea: string;
  temaAbordado: string;
  explicacaoCorreta: string;
  analiseDistratores: Record<string, string>;
  textoCompletoFormatado: string;
}

export async function verificarStatusGemini(): Promise<{
  configurado: boolean;
  modelo: string;
  modelosDisponiveis?: { id: string; nome: string }[];
}> {
  return apiFetch('/api/ai/status');
}

export async function corrigirOrtografiaComAi(
  questaoId: string,
  enunciado?: string,
  apiKey?: string,
  model?: string,
): Promise<OrtografiaResponse> {
  return apiFetch<OrtografiaResponse>('/api/ai/corrigir-ortografia', {
    method: 'POST',
    body: JSON.stringify({
      questaoId,
      enunciado,
      apiKey: apiKey || getStoredGeminiApiKey(),
      model: model || getStoredGeminiModel(),
    }),
  });
}

export async function gerarExplicacaoComAi(
  questaoId: string,
  apiKey?: string,
  model?: string,
): Promise<ExplicacaoResponse> {
  return apiFetch<ExplicacaoResponse>('/api/ai/gerar-explicacao', {
    method: 'POST',
    body: JSON.stringify({
      questaoId,
      apiKey: apiKey || getStoredGeminiApiKey(),
      model: model || getStoredGeminiModel(),
    }),
  });
}

export async function salvarAlteracoesQuestao(
  id: string,
  dados: {
    enunciado?: string;
    explicacao?: string;
    respostaCorreta?: string;
    nivelDeDificuldade?: string;
    subareaId?: number;
    alternativas?: { letra: string; texto: string }[];
  },
) {
  let backendResult: any = null;
  let backendError: any = null;

  try {
    backendResult = await apiFetch(`/api/questoes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dados),
    });
  } catch (err) {
    backendError = err;
  }

  // Sincroniza também diretamente com o Firebase Firestore
  try {
    await fetch('/api/questoes/sync-firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...dados }),
    });
  } catch {
    // Não bloqueia se falhar apenas a chamada auxiliar
  }

  if (backendResult) return backendResult;
  if (backendError) throw backendError;
  return { ok: true, id };
}
