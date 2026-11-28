'use client';

import Image from 'next/image';
import {
  AVATAR_FRAME_TONES,
  AVATAR_PRESETS,
  getUserInitials,
} from '@/features/profile/profile-extras-logic';
import type { AvatarFrameTone, AvatarPresetId } from '@/features/profile/types';

interface UserAvatarDisplayProps {
  name: string;
  customDataUrl: string | null;
  presetId: AvatarPresetId | null;
  frame: AvatarFrameTone;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_MAP = {
  sm: { box: 'size-8', emoji: 'text-base', text: 'text-xs', px: 32, ring: 'ring-2 ring-offset-1' },
  md: { box: 'size-12', emoji: 'text-2xl', text: 'text-sm', px: 48, ring: 'ring-2 ring-offset-2' },
  lg: { box: 'size-20', emoji: 'text-4xl', text: 'text-xl', px: 80, ring: 'ring-4 ring-offset-2' },
  xl: { box: 'size-24 sm:size-28', emoji: 'text-5xl', text: 'text-2xl', px: 112, ring: 'ring-4 ring-offset-2' },
} as const;

export function UserAvatarDisplay({
  name,
  customDataUrl,
  presetId,
  frame,
  size = 'xl',
}: UserAvatarDisplayProps) {
  const dims = SIZE_MAP[size];
  const frameSpec =
    AVATAR_FRAME_TONES.find((t) => t.id === frame) ?? AVATAR_FRAME_TONES[0];
  const preset = presetId
    ? AVATAR_PRESETS.find((p) => p.id === presetId) ?? null
    : null;

  return (
    <div
      className={`relative ${dims.box} shrink-0 overflow-hidden rounded-full ${dims.ring} ${frameSpec.ringClass} ring-offset-card shadow-xs flex items-center justify-center ${
        preset ? preset.bgClass : 'bg-story-blush'
      }`}
    >
      {customDataUrl ? (
        <Image
          src={customDataUrl}
          alt={`Ảnh đại diện của ${name}`}
          width={dims.px}
          height={dims.px}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : preset ? (
        <span className={dims.emoji} role="img" aria-label={preset.label}>
          {preset.emoji}
        </span>
      ) : (
        <span className={`${dims.text} font-extrabold text-primary`}>
          {getUserInitials(name)}
        </span>
      )}
    </div>
  );
}
