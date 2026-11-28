import React from 'react';
import { prisma, EntryStatus } from '@headless/database';
import { InteractiveDashboard } from '@/components/dashboard/interactive-dashboard';
import { getContentEntriesStore } from '@/lib/mock-content-store';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let fallbackPublished = 472;
  let fallbackDraft = 80;
  let fallbackScheduled = 0;

  try {
    const store = getContentEntriesStore();
    fallbackPublished = store.filter((e) => e.status === 'PUBLISHED').length;
    fallbackDraft = store.filter((e) => e.status === 'DRAFT').length;
    fallbackScheduled = store.filter((e) => e.status === 'SCHEDULED').length;
  } catch {}

  const [
    publishedCount,
    draftCount,
    scheduledCount,
    mediaCount,
    usersCount,
    contentTypesCount,
  ] = await Promise.all([
    prisma.contentEntry.count({ where: { status: EntryStatus.PUBLISHED } }).catch(() => fallbackPublished),
    prisma.contentEntry.count({ where: { status: EntryStatus.DRAFT } }).catch(() => fallbackDraft),
    prisma.contentEntry.count({ where: { status: EntryStatus.SCHEDULED } }).catch(() => fallbackScheduled),
    prisma.media.count().catch(() => 12),
    prisma.user.count().catch(() => 7),
    prisma.contentType.count().catch(() => 4),
  ]);

  return (
    <InteractiveDashboard
      publishedCount={publishedCount}
      draftCount={draftCount}
      scheduledCount={scheduledCount}
      mediaCount={mediaCount}
      usersCount={usersCount}
      contentTypesCount={contentTypesCount}
    />
  );
}
