import type { PluginClientContext } from "@getpaseo/plugin/client";
import { PdfPanel } from "./client/panel";
import { TranslationSidebar } from "./client/translation-sidebar";
import { releaseRuntime } from "./client/runtime-release";

export default function contribute(client: PluginClientContext) {
  const removePanel = client.addFilePanel({
    id: "pdfjs",
    title: "PDF.js 划词翻译",
    icon: "FileText",
    files: { extensions: ["pdf"] },
    Component: PdfPanel,
  });
  const removeTranslation = client.addSidebarHeaderItem({
    id: "translation",
    title: "中英翻译",
    Component: TranslationSidebar,
  });
  return () => {
    removeTranslation();
    removePanel();
    releaseRuntime();
  };
}
