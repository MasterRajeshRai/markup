import { getAdminSession } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminProfile, updateAdminProfile } from '@/lib/admin-profile-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const profile = getAdminProfile();
    const session = await getAdminSession(req);

    const user = session?.user
      ? {
          ...session.user,
          name: profile.name || session.user.name,
          email: profile.email || session.user.email,
          avatarUrl: profile.avatarUrl ?? session.user.avatarUrl,
        }
      : {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          avatarUrl: profile.avatarUrl,
          role: profile.role,
          roleName: profile.roleName,
          roles: [
            {
              slug: profile.role,
              name: profile.roleName,
              permissions: ['*'],
            },
          ],
          permissions: ['*'],
        };

    return NextResponse.json({
      authenticated: true,
      user,
    });
  } catch (err) {
    console.error('[AuthMe] Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, avatarUrl } = body;

    const updates: Record<string, any> = {};
    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim();
    }
    if (typeof email === 'string' && email.trim()) {
      updates.email = email.trim();
    }
    if (avatarUrl !== undefined) {
      updates.avatarUrl = avatarUrl;
    }

    const updated = updateAdminProfile(updates);

    return NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        avatarUrl: updated.avatarUrl,
        role: updated.role,
        roleName: updated.roleName,
        roles: [
          {
            slug: updated.role,
            name: updated.roleName,
            permissions: ['*'],
          },
        ],
        permissions: ['*'],
      },
    });
  } catch (err) {
    console.error('[AuthMe] PATCH Error:', err);
    return NextResponse.json({ error: 'Failed to update admin profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return PATCH(req);
}
