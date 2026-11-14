export async function onRequest(context: PagesFunction) {
  return context.env.DOT_WORKER.fetch(context.request);
}
