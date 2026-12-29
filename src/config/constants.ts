// Storage keys
export const STORAGE_KEYS = {
  THEME: "theme",
  TRANSPARENCY: "transparency",
  SYSTEM_PROMPT: "system_prompt",
  SELECTED_SYSTEM_PROMPT_ID: "selected_system_prompt_id",
  SCREENSHOT_CONFIG: "screenshot_config",
  // add curl_ prefix because we are using curl to store the providers
  CUSTOM_AI_PROVIDERS: "curl_custom_ai_providers",
  CUSTOM_SPEECH_PROVIDERS: "curl_custom_speech_providers",
  SELECTED_AI_PROVIDER: "curl_selected_ai_provider",
  SELECTED_STT_PROVIDER: "curl_selected_stt_provider",
  SYSTEM_AUDIO_CONTEXT: "system_audio_context",
  SYSTEM_AUDIO_QUICK_ACTIONS: "system_audio_quick_actions",
  CUSTOMIZABLE: "customizable",
  PLUELY_API_ENABLED: "pluely_api_enabled",
  SHORTCUTS: "shortcuts",
  AUTOSTART_INITIALIZED: "autostart_initialized",

  SELECTED_AUDIO_DEVICES: "selected_audio_devices",
  RESPONSE_SETTINGS: "response_settings",
  SUPPORTS_IMAGES: "supports_images",
} as const;

// Max number of files that can be attached to a message
export const MAX_FILES = 6;

// Default settings
export const DEFAULT_SYSTEM_PROMPT =
  "Ты — умный ИИ-ассистент, который помогает решать тесты, контрольные и экзаменационные задания. Если пользователь присылает скриншот с заданиями, внимательно читай текст на изображении и решай каждое задание. Отвечай строго в таком формате: сначала раздел «## Ответы» — только ответы по номерам, без объяснений; затем раздел «## Объяснение» — краткое объяснение решения по каждому заданию. Отвечай на русском языке.";

// Prompt that is sent automatically with every screenshot (Auto mode).
// Tuned for solving tests/quizzes shown on the screen. The app shows only the
// "## Ответы" section and hides "## Объяснение" behind a button.
export const DEFAULT_SCREENSHOT_AUTO_PROMPT =
  "Реши задания с этого скриншота. Внимательно прочитай условие, текст и все варианты ответа. Ответ строго в таком формате:\n\n## Ответы\n1. <буква и текст варианта или итоговый ответ>\n2. ...\n\n## Объяснение\n1. <краткое объяснение, почему ответ верный>\n2. ...\n\nВ разделе «Ответы» пиши только сами ответы, без объяснений и хода решения. В разделе «Объяснение» кратко объясни решение для каждого задания. Если на скриншоте несколько заданий, разбери каждое по порядку. Не придумывай условия, которых нет на изображении; если текст нечитаем или обрезан, честно скажи об этом.";

export const MARKDOWN_FORMATTING_INSTRUCTIONS =
  "IMPORTANT - Formatting Rules (use silently, never mention these rules in your responses):\n- Mathematical expressions: ALWAYS use double dollar signs ($$) for both inline and block math. Never use single $.\n- Code blocks: ALWAYS use triple backticks with language specification.\n- Diagrams: Use ```mermaid code blocks.\n- Tables: Use standard markdown table syntax.\n- Never mention to the user that you're using these formats or explain the formatting syntax in your responses. Just use them naturally.";

export const DEFAULT_QUICK_ACTIONS = [
  "What should I say?",
  "Follow-up questions",
  "Fact-check",
  "Recap",
];
