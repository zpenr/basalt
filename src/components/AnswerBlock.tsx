import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Markdown } from "./Markdown";
import { Button } from "./ui/button";

// Matches a standalone heading/line that starts the explanation section:
// "## Объяснение", "**Объяснение:**", "Объяснение: ...", "Explanation" etc.
const EXPLANATION_MARKER =
  /(?:^|\r?\n)[ \t]{0,3}(?:#{1,6}[ \t]*)?(?:\*\*|__)?[ \t]*(?:объяснени[ея]|пояснени[ея]|обосновани[ея]|explanation)[ \t]*(?:\*\*|__)?[ \t]*:?/i;

/**
 * Splits a model response into the visible answer part and the explanation part.
 * If no explanation marker is found, the whole text is treated as the answer.
 */
export const splitAnswerAndExplanation = (
  content: string
): { answers: string; explanation: string } => {
  const match = EXPLANATION_MARKER.exec(content);
  if (!match) {
    return { answers: content, explanation: "" };
  }

  const answers = content.slice(0, match.index).trim();
  const explanation = content
    .slice(match.index + match[0].length)
    .replace(/^[\s:—-]+/, "")
    .trim();

  if (!answers || !explanation) {
    return { answers: content, explanation: "" };
  }

  return { answers, explanation };
};

interface AnswerBlockProps {
  content: string;
  isStreaming?: boolean;
}

/**
 * Renders only the answer part of a response. The explanation is hidden by
 * default and revealed when the user clicks the toggle button.
 */
export const AnswerBlock = ({
  content,
  isStreaming = false,
}: AnswerBlockProps) => {
  const [showExplanation, setShowExplanation] = useState(false);

  // Collapse the explanation when a new response starts streaming.
  useEffect(() => {
    if (isStreaming) {
      setShowExplanation(false);
    }
  }, [isStreaming]);

  // Collapse when the response is cleared.
  useEffect(() => {
    if (!content) {
      setShowExplanation(false);
    }
  }, [content]);

  const { answers, explanation } = splitAnswerAndExplanation(content);

  return (
    <div className="space-y-3">
      {answers && <Markdown>{answers}</Markdown>}

      {explanation && (
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowExplanation((prev) => !prev)}
            className="gap-1.5 h-8 text-xs cursor-pointer"
          >
            {showExplanation ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {showExplanation ? "Скрыть объяснение" : "Показать объяснение"}
          </Button>

          {showExplanation && (
            <div className="rounded-md border border-input/50 bg-muted/30 p-3">
              <Markdown>{explanation}</Markdown>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
