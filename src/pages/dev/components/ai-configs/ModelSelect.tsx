import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Selection, TextInput } from "@/components";
import { deepVariableReplacer } from "@/lib";
import curl2Json from "@bany/curl-to-json";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import { RefreshCw } from "lucide-react";

interface ModelOption {
  label: string;
  value: string;
}

const MODELS_TIMEOUT_MS = 15000;

function buildAllVariables(variables: Record<string, string>) {
  const upper = Object.fromEntries(
    Object.entries(variables).map(([key, value]) => [key.toUpperCase(), value])
  );
  return {
    ...upper,
    ...variables,
    SYSTEM_PROMPT: "",
    TEXT: "",
    IMAGE: "",
  };
}

/**
 * Derive the models-list URL and auth headers from the provider's chat curl.
 * Returns null when the endpoint does not follow a known chat-completions
 * style URL (e.g. exotic custom providers) so the caller can fall back to a
 * plain text input.
 */
function getModelsRequest(providerCurl: string, variables: Record<string, string>) {
  let curlJson;
  try {
    curlJson = curl2Json(providerCurl);
  } catch {
    return null;
  }
  const rawUrl = curlJson?.url || "";
  if (!rawUrl) return null;

  const chatPath = /\/(chat\/completions|messages|responses|chat)\/?(\?.*)?$/i;
  if (!chatPath.test(rawUrl)) return null;

  const allVariables = buildAllVariables(variables);
  const url = deepVariableReplacer(
    rawUrl.replace(chatPath, "/models"),
    allVariables
  );
  const rawHeaders: Record<string, string> = curlJson?.header || {};
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawHeaders)) {
    if (key.toLowerCase() === "content-type") continue;
    headers[key] = deepVariableReplacer(String(value), allVariables);
  }
  headers["Accept"] = "application/json";
  return { url, headers };
}

function parseModels(json: any): ModelOption[] {
  const list: any[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.models)
    ? json.models
    : Array.isArray(json)
    ? json
    : [];

  const items = list
    .map((item) => {
      const id = String(item?.id ?? item?.name ?? item?.model ?? "").trim();
      if (!id) return null;
      const label = String(item?.name ?? item?.display_name ?? id).trim();
      const type = item?.type ? String(item.type).toLowerCase() : "";
      return { id, label: label && label !== id ? `${label} (${id})` : id, type };
    })
    .filter(Boolean) as { id: string; label: string; type: string }[];

  // If the API marks chat models explicitly, keep only those (this drops
  // embedding / decision models that cannot answer chat requests).
  const hasChatType = items.some((item) => item.type === "chat");
  const filtered = items.filter((item) => {
    if (hasChatType) return item.type === "chat";
    if (item.type && item.type !== "model") return false;
    return !/embed/i.test(item.id);
  });

  const seen = new Set<string>();
  const options: ModelOption[] = [];
  for (const item of filtered) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    options.push({ label: item.label, value: item.id });
  }
  return options;
}

export const ModelSelect = ({
  providerCurl,
  providerId,
  variables,
  value,
  onChange,
}: {
  providerCurl: string;
  providerId: string;
  variables: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}) => {
  const [models, setModels] = useState<ModelOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const apiKey = variables?.api_key || "";
  // Only provider/auth inputs affect the models request: selecting a model
  // updates `variables` too and must not trigger a re-fetch / reset.
  const authSignature = useMemo(
    () =>
      JSON.stringify(
        Object.fromEntries(
          Object.entries(variables || {}).filter(
            ([key]) => key.toLowerCase() !== "model"
          )
        )
      ),
    [variables]
  );
  const modelsRequest = useMemo(
    () => getModelsRequest(providerCurl, JSON.parse(authSignature)),
    [providerCurl, authSignature]
  );
  const isLocal = /localhost|127\.0\.0\.1/i.test(modelsRequest?.url || "");
  const canFetch = !!modelsRequest && (apiKey.trim().length > 0 || isLocal);

  const fetchModels = useCallback(async () => {
    if (!modelsRequest || !canFetch) {
      setModels([]);
      setError(null);
      setIsLoading(false);
      return;
    }
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MODELS_TIMEOUT_MS);
    try {
      const response = await tauriFetch(modelsRequest.url, {
        method: "GET",
        headers: modelsRequest.headers,
        signal: controller.signal,
      });
      if (requestId !== requestIdRef.current) return;
      if (!response.ok) {
        let detail = "";
        try {
          detail = (await response.text()).slice(0, 200);
        } catch {}
        throw new Error(
          `${response.status} ${response.statusText}${detail ? ` — ${detail}` : ""}`
        );
      }
      const json = await response.json();
      if (requestId !== requestIdRef.current) return;
      const parsed = parseModels(json);
      setModels(parsed);
      if (parsed.length === 0) {
        setError("API returned an empty model list");
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setModels([]);
      const message =
        err instanceof Error
          ? err.name === "AbortError"
            ? "Request timed out"
            : err.message
          : String(err);
      setError(`Failed to load models: ${message}`);
    } finally {
      clearTimeout(timer);
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, [modelsRequest, canFetch]);

  // Reset and fetch when provider or API key changes (debounced so typing a
  // key does not fire a request on every keystroke).
  useEffect(() => {
    setModels([]);
    setError(null);
    if (!canFetch) {
      setError(
        modelsRequest
          ? null
          : "This provider has no known models endpoint — enter the model manually"
      );
      setIsLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      void fetchModels();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchModels, canFetch, modelsRequest, providerId]);

  const options = useMemo(() => {
    const list = [...models];
    if (value && !list.some((option) => option.value === value)) {
      list.unshift({ label: value, value });
    }
    return list;
  }, [models, value]);

  const header = (
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-none">Model</p>
        <p className="text-xs text-muted-foreground mt-1">
          {isLoading
            ? "Loading models from the provider API…"
            : error
            ? error
            : `Models fetched from the provider API (${models.length})`}
        </p>
      </div>
      <Button
        type="button"
        size="icon"
        variant="outline"
        onClick={() => void fetchModels()}
        disabled={isLoading || !canFetch}
        className="shrink-0 h-8 w-8"
        title="Refresh model list"
      >
        <RefreshCw
          className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
        />
      </Button>
    </div>
  );

  if (error || !canFetch) {
    return (
      <div className="space-y-2">
        {header}
        <TextInput
          placeholder="Enter model name"
          value={value}
          onChange={onChange}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {header}
      <Selection
        selected={value}
        options={options}
        placeholder={
          isLoading
            ? "Loading models…"
            : options.length
            ? "Choose a model"
            : "No models available"
        }
        isLoading={isLoading}
        onChange={(next) => onChange(next)}
      />
    </div>
  );
};
