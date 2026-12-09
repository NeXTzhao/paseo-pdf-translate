import { MAX_SELECTION_LENGTH } from "../../shared/rpc";
import type { CreateViewerControllerOptions } from "../viewer-types";

export class SelectionTranslation {
  private enabled = false;
  private popup: HTMLDivElement | null = null;
  private timer: number | undefined;
  private sequence = 0;

  constructor(
    private readonly root: HTMLDivElement,
    private readonly translate: CreateViewerControllerOptions["translate"],
  ) {
    root.addEventListener("pointerdown", this.onPointerDown);
    root.addEventListener("pointerup", this.onPointerUp);
    root.addEventListener("dblclick", this.onPointerUp);
    root.addEventListener("keyup", this.onKeyUp);
    root.addEventListener("scroll", this.onScroll, true);
    window.addEventListener("resize", this.close);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.close();
  }

  close = (): void => {
    window.clearTimeout(this.timer);
    this.sequence += 1;
    this.popup?.remove();
    this.popup = null;
  };

  destroy(): void {
    this.close();
    this.root.removeEventListener("pointerdown", this.onPointerDown);
    this.root.removeEventListener("pointerup", this.onPointerUp);
    this.root.removeEventListener("dblclick", this.onPointerUp);
    this.root.removeEventListener("keyup", this.onKeyUp);
    this.root.removeEventListener("scroll", this.onScroll, true);
    window.removeEventListener("resize", this.close);
  }

  private onScroll = (event: Event): void => {
    if (!this.popup?.contains(event.target as Node)) this.close();
  };

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.popup?.contains(event.target as Node)) this.close();
  };

  private onPointerUp = (event: MouseEvent): void => {
    if (event.button === 0 && !this.popup?.contains(event.target as Node)) this.schedule();
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (event.key === "Escape") this.close();
    if (event.shiftKey && /^(Arrow|Home|End|Page)/.test(event.key)) this.schedule();
  };

  private schedule(): void {
    if (!this.enabled) return;
    this.close();
    this.timer = window.setTimeout(() => void this.showSelection(), 220);
  }

  private async showSelection(): Promise<void> {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const inTextLayer = (node: Node) => {
      const layer = (node instanceof Element ? node : node.parentElement)?.closest(".textLayer");
      return layer && this.root.contains(layer);
    };
    if (!inTextLayer(range.startContainer) || !inTextLayer(range.endContainer)) return;
    const text = selection.toString().replace(/\s+/g, " ").trim();
    if (!/\p{L}/u.test(text)) return;

    const sequence = this.sequence;
    const body = this.openPopup(range.getBoundingClientRect());
    if (text.length > MAX_SELECTION_LENGTH) {
      body.textContent = `请少选一些文字（最多 ${MAX_SELECTION_LENGTH} 字符）。`;
      return;
    }
    body.textContent = "翻译中…";
    try {
      const { translation } = await this.translate({ text });
      if (sequence === this.sequence) body.textContent = translation;
    } catch {
      if (sequence === this.sequence) body.textContent = "Google 翻译暂时不可用，请稍后重新选中。";
    }
    if (sequence === this.sequence && this.popup) {
      this.placePopup(this.popup, range.getBoundingClientRect());
    }
  }

  private openPopup(anchor: DOMRect): HTMLDivElement {
    const popup = document.createElement("div");
    popup.className = "paseo-pdfjs-translation";
    const heading = document.createElement("header");
    heading.textContent = "中文翻译";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "关闭翻译");
    close.addEventListener("click", this.close);
    heading.append(close);

    const body = document.createElement("div");
    body.className = "paseo-pdfjs-translation-text";
    body.setAttribute("role", "status");
    popup.append(heading, body);
    this.root.append(popup);
    this.popup = popup;
    this.placePopup(popup, anchor);
    return body;
  }

  private placePopup(popup: HTMLDivElement, anchor: DOMRect): void {
    const bounds = this.root.getBoundingClientRect();
    const below = anchor.bottom - bounds.top + 8;
    const above = anchor.top - bounds.top - popup.offsetHeight - 8;
    const top = below + popup.offsetHeight <= bounds.height ? below : above;
    popup.style.left = `${Math.max(4, Math.min(anchor.left - bounds.left, bounds.width - popup.offsetWidth - 4))}px`;
    popup.style.top = `${Math.max(4, Math.min(top, bounds.height - popup.offsetHeight - 4))}px`;
  }
}
