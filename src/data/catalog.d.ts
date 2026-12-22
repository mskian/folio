declare module "virtual:folio-pages" {
  const loaders: Array<null | (() => Promise<{ default: unknown }>)>;
  export default loaders;
}
