declare module "virtual:folio-pages" {
  const loaders: Array<null | (() => Promise<{ default: unknown }>)>;
  export default loaders;
}

declare module "virtual:folio-notes" {
  type Article = {
    default: import("mdx/types").MDXContent;
    folioNote: unknown;
  };
  const loaders: ReadonlyMap<string, () => Promise<Article>>;
  export default loaders;
}
