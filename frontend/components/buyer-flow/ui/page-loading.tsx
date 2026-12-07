export default function PageLoading() {
  return (
    <main className="page-loading" role="status" aria-live="polite">
      <span className="page-loading__spinner" aria-hidden="true" />
      <span>Loading</span>
    </main>
  );
}
