import type { MermaidConfig } from "mermaid";

let mermaidQueue: Promise<unknown> = Promise.resolve();

export function renderMermaidQueued(
  renderId: string,
  code: string,
  config: Pick<
    MermaidConfig,
    "theme" | "fontFamily" | "htmlLabels" | "markdownAutoWrap"
  >
): Promise<{ svg: string }> {
  const task = mermaidQueue.then(async () => {
    const mermaid = (await import("mermaid")).default;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: config.theme ?? "default",
      ...(config.fontFamily ? { fontFamily: config.fontFamily } : {}),
      ...(config.htmlLabels !== undefined
        ? { htmlLabels: config.htmlLabels }
        : {}),
      ...(config.markdownAutoWrap !== undefined
        ? { markdownAutoWrap: config.markdownAutoWrap }
        : {}),
    });
    return mermaid.render(renderId, code);
  });

  // Keep queue moving even if one diagram fails
  mermaidQueue = task.catch(() => undefined);
  return task;
}
