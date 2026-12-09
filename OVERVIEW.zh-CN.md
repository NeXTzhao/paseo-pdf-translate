在 Paseo 中打开 PDF，划选文字后在原文旁显示简体中文译文。通过「打开方式」选 **PDF.js 划词翻译**，开启「划词翻译」，然后划选单词、句子或段落。按 Esc 或点 × 关闭译文。

每次打开新标签时，翻译开关默认关闭。开启后，Paseo 主机会把选中的文字发送到 `translate.googleapis.com` 的 Google 非官方网页翻译接口，每次最多 800 个字符。翻译请求只包含选中的文字，无需 API 密钥。该接口可能限流或暂时不可用。

阅读器支持搜索、缩放和选中文本。扫描版 PDF 需要文字层才能划词。支持 Paseo 桌面端和网页端，客户端和守护进程均需 Paseo 0.13.0 或更高版本。安装时守护进程主机需要 Node.js 和 npm。

基于 Josh Bendavid 的 [PDF viewer (PDF.js)](https://github.com/bendavid/paseo-pdfjs-viewer)，保留了原项目的 MIT 许可证和第三方声明。
