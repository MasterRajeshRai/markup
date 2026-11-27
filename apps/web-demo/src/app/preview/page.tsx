import React from 'react';
import { cmsClient } from '@/lib/cms-client';
import { BlockRenderer } from '@/components/block-renderer';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; entryId?: string }>;
}) {
  const { token, entryId } = await searchParams;

  if (!token || !entryId) {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-6 space-y-3 bg-[#F8F9FE] min-h-screen">
        <h1 className="text-xl font-bold text-[#00296b] font-display">Missing Preview Credentials</h1>
        <p className="text-xs text-gray-500">A signed preview token and entryId parameter are required.</p>
      </div>
    );
  }

  let entry: any = null;
  let errorMsg = null;

  try {
    const res = await cmsClient.getEntry(entryId, token);
    entry = res.data;
  } catch (err: any) {
    errorMsg = err.message;
  }

  if (!entry) {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-6 space-y-3 bg-[#F8F9FE] min-h-screen">
        <h1 className="text-xl font-bold text-red-600 font-display">Invalid or Expired Preview Token</h1>
        <p className="text-xs text-gray-500">{errorMsg || 'The preview token has expired or is invalid.'}</p>
      </div>
    );
  }

  const blocks = Array.isArray(entry.blocks) ? entry.blocks : [];

  return (
    <div className="bg-[#F8F9FE] text-[#00296b] min-h-screen pb-20">
      {/* Top Preview Banner */}
      <div className="sticky top-16 z-30 bg-gradient-to-r from-[#00296b] to-[#003f88] text-white px-6 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md">
        <span>PREVIEW MODE — Viewing unpublished draft (Version {entry.currentVersion || 1})</span>
        <span className="font-mono text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full">
          Status: {entry.status}
        </span>
      </div>

      <div className="py-10 max-w-4xl mx-auto px-6 text-center space-y-3">
        <h1 className="heading-xl">{entry.title}</h1>
        <p className="text-xs text-gray-500 font-mono">Slug: /{entry.slug}</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {blocks.map((block: any) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </div>
    </div>
  );
}
