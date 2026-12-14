import { useRef, useState } from "react";
import type { TranslationInputProps } from "../translation-input-props";

export function WebTranslationInput({
  colors,
  value,
  disabled,
  onChange,
  onError,
}: TranslationInputProps) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);

  async function useClipboard(action: "copy" | "paste") {
    const field = input.current;
    if (!field || !range || (field.readOnly && action === "paste")) return;
    const { start, end } = range;
    setRange(null);
    field.focus();

    try {
      if (action === "copy") {
        await navigator.clipboard.writeText(field.value.slice(start, end));
      } else {
        const before = field.value;
        const pasted = await navigator.clipboard.readText();
        if (!pasted || !field.isConnected || field.readOnly || field.value !== before) return;
        field.setRangeText(pasted, start, end, "end");
        onChange(field.value);
      }
    } catch {
      onError(
        action === "copy" ? "无法访问剪贴板，请用复制快捷键。" : "无法读取剪贴板，请用粘贴快捷键。",
      );
    }
  }

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setRange(null);
      }}
      onKeyDown={(event) => {
        if (range && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setRange(null);
          input.current?.focus();
        }
      }}
    >
      <textarea
        ref={input}
        aria-label="要翻译的文字"
        placeholder="输入单词或句子"
        value={value}
        readOnly={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
        onPointerDown={() => setRange(null)}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          const field = event.currentTarget;
          setRange({ start: field.selectionStart, end: field.selectionEnd });
          field.focus();
        }}
        style={{
          display: "block",
          boxSizing: "border-box",
          width: "100%",
          height: 92,
          resize: "vertical",
          padding: 8,
          border: `1px solid ${colors.border}`,
          borderRadius: 6,
          backgroundColor: colors.surface0,
          color: colors.foreground,
          font: "inherit",
        }}
      />
      {range && (
        <div role="group" aria-label="剪贴板操作" style={{ display: "flex", gap: 8, marginTop: 4 }}>
          {(["copy", "paste"] as const).map((action) => (
            <button
              key={action}
              type="button"
              disabled={action === "copy" ? range.start === range.end : disabled}
              onClick={() => void useClipboard(action)}
              style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: "4px 12px",
                backgroundColor: colors.surface1,
                color: colors.foreground,
                font: "inherit",
              }}
            >
              {action === "copy" ? "复制" : "粘贴"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
