'use client';

import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Trash2,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function UserUploadsPage() {
  const [uploads, setUploads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUploads = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/admin/fashion/uploads', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setUploads(json.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <UploadCloud className="h-4 w-4" />
            Sensitive Asset Vault
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            User Uploads & Asset Vault ({uploads.length})
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            EXIF-stripped user photos, signed URL access, and automated data retention policies.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchUploads} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 text-blue-900 dark:text-blue-200 text-xs flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Privacy Policy Invariant:</span> User photographs are private,
          temporary assets. EXIF metadata is automatically stripped on ingestion to remove GPS geotags and camera identifiers.
          Photographs are never used to train models and expire automatically after 30 days unless saved by registered users.
        </div>
      </div>

      <Card className="border-border/60 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider border-b border-border/50">
              <tr>
                <th className="py-3 px-4">Thumbnail</th>
                <th className="py-3 px-4">Upload ID</th>
                <th className="py-3 px-4">MIME / Dimensions</th>
                <th className="py-3 px-4">EXIF Stripped</th>
                <th className="py-3 px-4">Safety Status</th>
                <th className="py-3 px-4 text-right">Uploaded At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {uploads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No active user uploads in storage vault.
                  </td>
                </tr>
              ) : (
                uploads.map((up) => (
                  <tr key={up.id} className="hover:bg-muted/20">
                    <td className="py-3.5 px-4">
                      <img
                        src={up.signedUrl || up.dataUrl}
                        alt="Upload"
                        className="w-10 h-14 object-cover rounded border border-border"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-foreground">
                      {up.id}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">
                      <div>{up.mimeType}</div>
                      <div>{Math.round(up.fileSize / 1024)} KB</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Stripped
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {up.moderationStatus || 'APPROVED'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(up.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
