/** Server render used at build time by script/prerender.ts to produce static HTML for every route. */
import { renderToString } from "react-dom/server";
import App from "./App";
import { ArticleDataContext } from "./lib/content";
import type { ArticlePage } from "@shared/articles";

export function render(url: string, article: ArticlePage | null = null): string {
  return renderToString(
    <ArticleDataContext.Provider value={article}>
      <App ssrPath={url} ssrSearch="" />
    </ArticleDataContext.Provider>,
  );
}
