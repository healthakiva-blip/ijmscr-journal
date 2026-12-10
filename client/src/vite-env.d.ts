/// <reference types="vite/client" />
declare module "virtual:pm-index" {
  import type { ArticleSummary } from "@shared/articles";
  const index: ArticleSummary[];
  export default index;
}
