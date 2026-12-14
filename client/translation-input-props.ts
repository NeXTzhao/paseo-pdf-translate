import type { PluginPopoverProps } from "@getpaseo/plugin/client";

export interface TranslationInputProps {
  colors: PluginPopoverProps["theme"]["colors"];
  value: string;
  disabled: boolean;
  onChange(value: string): void;
  onError(message: string): void;
}
