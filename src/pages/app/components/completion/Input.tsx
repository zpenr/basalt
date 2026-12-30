import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
  Input as InputComponent,
  AnswerBlock,
} from "@/components";
import { UseCompletionReturn } from "@/types";

export const Input = ({
  isPopoverOpen,
  isLoading,
  reset,
  input,
  setInput,
  handleKeyPress,
  handlePaste,
  error,
  response,
  scrollAreaRef,
  inputRef,
  isHidden,
  keepEngaged,
  resizeWindow,
}: UseCompletionReturn & { isHidden: boolean }) => {
  const [popoverElement, setPopoverElement] = useState<HTMLDivElement | null>(
    null
  );

  // Keep the overlay window as small as the response content needs. When the
  // answer streams in, the explanation is toggled or an error appears, the
  // content resizes and the window follows it (up to the max popover height).
  useEffect(() => {
    if (!isPopoverOpen || !popoverElement) return;

    const handleResize = () => {
      resizeWindow(true);
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(popoverElement);
    handleResize();

    return () => {
      observer.disconnect();
    };
  }, [isPopoverOpen, popoverElement, resizeWindow]);

  // Also refit after each response update and once more after rendering settles
  // (markdown/streaming content can change height after the first paint).
  useEffect(() => {
    if (!isPopoverOpen || !popoverElement) return;
    resizeWindow(true);
    const timeoutId = setTimeout(() => resizeWindow(true), 150);
    return () => clearTimeout(timeoutId);
  }, [
    response,
    error,
    isLoading,
    isPopoverOpen,
    popoverElement,
    resizeWindow,
  ]);

  return (
    <div className="relative flex-1">
      <Popover
        open={isPopoverOpen}
        onOpenChange={(open) => {
          if (!open && !isLoading && !keepEngaged) {
            reset();
          }
        }}
      >
        <PopoverTrigger asChild className="!border-none !bg-transparent">
          <div className="relative select-none">
            <InputComponent
              ref={inputRef}
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              onPaste={handlePaste}
              disabled={isLoading || isHidden}
              className="pr-2"
            />

            {/* Loading indicator */}
            {isLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 animate-pulse">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
        </PopoverTrigger>

        {/* Response Panel */}
        <PopoverContent
          align="end"
          side="bottom"
          className="w-screen p-0 border shadow-lg overflow-hidden"
          sideOffset={8}
        >
          <div ref={setPopoverElement} className="flex flex-col">
            <ScrollArea ref={scrollAreaRef} className="max-h-[360px]">
              <div className="p-4">
                {error && (
                  <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
                    <strong>Error:</strong> {error}
                  </div>
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 my-4 text-muted-foreground animate-pulse select-none">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Generating response...</span>
                  </div>
                )}
                {response && (
                  <AnswerBlock content={response} isStreaming={isLoading} />
                )}
              </div>
            </ScrollArea>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
