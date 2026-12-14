import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

export const MAX_SELECTION_LENGTH = 800;

export const translateSelection = defineRpc({
  name: "pdfjs.translate.selection",
  input: z.object({ text: z.string().trim().min(1).max(MAX_SELECTION_LENGTH) }),
  output: z.object({ translation: z.string() }),
});

export const translationTargets = ["zh-CN", "en"] as const;
export type TranslationTarget = (typeof translationTargets)[number];

export const translateText = defineRpc({
  name: "pdfjs.translate.text",
  input: z.object({
    text: z.string().trim().min(1).max(MAX_SELECTION_LENGTH),
    target: z.enum(translationTargets),
  }),
  output: z.object({ translation: z.string() }),
});

export const RUNTIME_PARTS = ["pdf", "viewer", "worker", "css"] as const;
export type RuntimePart = (typeof RUNTIME_PARTS)[number];

/** One source file of the PDF.js runtime, which the app loads on web only. */
export const runtimePart = defineRpc({
  name: "pdfjs.runtime.part",
  input: z.object({ part: z.enum(RUNTIME_PARTS) }),
  output: z.object({ version: z.string(), source: z.string() }),
});

/** Kinds match the `kind` PDF.js passes to its BinaryDataFactory. */
export const BINARY_KINDS = ["cMapUrl", "standardFontDataUrl", "wasmUrl"] as const;
export type BinaryKind = (typeof BINARY_KINDS)[number];

/** A CMap, standard font, or image decoder that the PDF.js worker asks for while parsing. */
export const binaryData = defineRpc({
  name: "pdfjs.binary",
  input: z.object({ kind: z.enum(BINARY_KINDS), filename: z.string().min(1).max(200) }),
  output: z.object({ base64: z.string().nullable() }),
});
