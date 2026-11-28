export default function Loading() {
  return (
    <section className="content-section" aria-busy="true" aria-label="Loading page">
      <div className="loading-block" style={{ width: '40%' }} />
      <div className="loading-block" style={{ width: '80%' }} />
      <div className="loading-block" style={{ width: '65%' }} />
    </section>
  );
}
