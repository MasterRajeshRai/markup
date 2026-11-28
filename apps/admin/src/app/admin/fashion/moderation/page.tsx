'use client';

import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function FashionModerationPage() {
  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1200px] mx-auto">
      <div className="border-b border-border/60 pb-6">
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
          <ShieldAlert className="h-4 w-4" />
          Content Trust & Safety
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Moderation & Privacy Guardrails
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Safety policies, automated nudity/NSFW filters, minor safety protections, and explicit consent records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              Automated Intake Guardrails
            </CardTitle>
            <CardDescription className="text-xs">
              Configured checks executed prior to third-party AI invocation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground">Explicit Try-On Consent Gate:</strong> Users must explicitly verify
                consent checkbox before photo upload is accepted by the server.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground">Automated EXIF Metadata Erasure:</strong> All GPS, camera make, and
                timestamp tags are scrubbed in memory during upload validation.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground">Minor Protection & Age Gate:</strong> The platform explicitly blocks
                inappropriate photographs and flags sexually suggestive or non-consensual uploads.
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground">Private Vault Isolation:</strong> User photos are never exposed to
                public web crawlers or indexed in sitemaps.
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Lock className="h-5 w-5 text-violet-500" />
              Data Retention & Deletion
            </CardTitle>
            <CardDescription className="text-xs">
              Storage life-cycle and GDPR/CCPA compliance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <div className="font-semibold text-foreground">Guest Upload Expiry</div>
              <p className="text-muted-foreground mt-1">
                Guest try-on inputs and outputs are automatically purged after 24 hours of inactivity.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <div className="font-semibold text-foreground">Registered User Deletion Rights</div>
              <p className="text-muted-foreground mt-1">
                Registered users can delete individual try-ons, uploaded photographs, and saved looks with immediate, permanent storage deletion.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <div className="font-semibold text-foreground">No AI Model Training</div>
              <p className="text-muted-foreground mt-1">
                Zero data retention for training. Our API contracts with neural try-on providers mandate zero data persistence for foundation model training.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
