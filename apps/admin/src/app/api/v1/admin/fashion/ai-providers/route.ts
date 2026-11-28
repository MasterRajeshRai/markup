import { NextRequest, NextResponse } from 'next/server';
import { fashionStore } from '@/lib/fashion/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const providers = fashionStore.getAiProviders().map((p) => ({
      ...p,
      apiKeyMasked: p.apiKeyEncrypted ? '••••••••••••' + p.apiKeyEncrypted.slice(-4) : '',
    }));
    return NextResponse.json({ data: providers });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve AI providers' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, isActive, apiEndpoint, apiKey, modelIdentifier, timeoutMs, costPerGeneration } = body;

    if (!provider) {
      return NextResponse.json({ error: 'provider is required' }, { status: 400 });
    }

    const updates: any = {};
    if (isActive !== undefined) updates.isActive = !!isActive;
    if (apiEndpoint !== undefined) updates.apiEndpoint = apiEndpoint;
    if (apiKey && !apiKey.startsWith('••••')) updates.apiKeyEncrypted = apiKey;
    if (modelIdentifier !== undefined) updates.modelIdentifier = modelIdentifier;
    if (timeoutMs !== undefined) updates.timeoutMs = parseInt(String(timeoutMs), 10);
    if (costPerGeneration !== undefined) updates.costPerGeneration = parseFloat(String(costPerGeneration));

    const updated = fashionStore.updateAiProvider(provider, updates);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update AI provider' }, { status: 500 });
  }
}
