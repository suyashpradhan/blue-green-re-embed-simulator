import dynamic from 'next/dynamic';

const ReindexStudio = dynamic(() => import('@/components/ReindexStudio'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-mono text-dim">Initializing Blue-Green Re-Embed Simulator…</p>
      </div>
    </div>
  ),
});

export default function Page() {
  return <ReindexStudio />;
}
