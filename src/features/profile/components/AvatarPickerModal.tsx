'use client';

import { useRef, useState } from 'react';
import { Camera, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { UserAvatarDisplay } from '@/features/profile/components/UserAvatarDisplay';
import {
  AVATAR_FRAME_TONES,
  AVATAR_PRESETS,
} from '@/features/profile/profile-extras-logic';
import { resizeImageToAvatarDataUrl } from '@/features/profile/profile-storage';
import type { AvatarFrameTone, AvatarPresetId } from '@/features/profile/types';

interface AvatarPickerModalProps {
  open: boolean;
  name: string;
  customDataUrl: string | null;
  presetId: AvatarPresetId | null;
  frame: AvatarFrameTone;
  onClose: () => void;
  onUploadAvatar: (dataUrl: string) => void;
  onSelectPreset: (presetId: AvatarPresetId) => void;
  onSelectFrame: (frame: AvatarFrameTone) => void;
  onClearAvatar: () => void;
}

export function AvatarPickerModal({
  open,
  name,
  customDataUrl,
  presetId,
  frame,
  onClose,
  onUploadAvatar,
  onSelectPreset,
  onSelectFrame,
  onClearAvatar,
}: AvatarPickerModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProcessing(true);
    try {
      const dataUrl = await resizeImageToAvatarDataUrl(file);
      onUploadAvatar(dataUrl);
      toast.success('Đã cập nhật ảnh đại diện mới!');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể tải ảnh đại diện.',
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div className="storybook-card w-full max-w-lg rounded-[2rem] p-6 sm:p-7 space-y-6 anim-story-reveal max-h-[90vh] overflow-y-auto thin-scroll">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="avatar-modal-title"
              className="text-2xl font-extrabold text-foreground"
            >
              Đổi ảnh đại diện
            </h2>
            <p className="text-sm text-muted-foreground">
              Tải ảnh từ máy tính hoặc chọn biểu tượng gia đình ấm áp.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp chọn ảnh đại diện"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-3xl bg-story-blush/70 border border-border p-5">
          <UserAvatarDisplay
            name={name}
            customDataUrl={customDataUrl}
            presetId={presetId}
            frame={frame}
            size="xl"
          />

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handleFileChange(event)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              type="button"
              disabled={processing}
              onClick={() => inputRef.current?.click()}
              className="rounded-full px-5 font-bold"
            >
              <Upload className="size-4" />
              {processing ? 'Đang cắt vuông ảnh...' : 'Tải ảnh từ máy'}
            </Button>
            {(customDataUrl || presetId) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onClearAvatar();
                  toast.success('Đã chuyển về ảnh chữ cái đầu.');
                }}
                className="rounded-full px-4 font-semibold"
              >
                <Trash2 className="size-4 text-destructive" />
                Dùng chữ cái đầu
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            Hoặc chọn biểu tượng gia đình
          </p>
          <div className="grid grid-cols-4 gap-2.5">
            {AVATAR_PRESETS.map((preset) => {
              const selected = !customDataUrl && presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset.id);
                    toast.success(`Đã chọn biểu tượng "${preset.label}"`);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 transition cursor-pointer ${
                    preset.bgClass
                  } ${
                    selected
                      ? 'border-primary ring-2 ring-primary/35 -translate-y-0.5'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <span className="text-2xl" role="img" aria-label={preset.label}>
                    {preset.emoji}
                  </span>
                  <span className="text-[11px] font-bold text-foreground truncate max-w-full">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            Màu khung viền
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AVATAR_FRAME_TONES.map((tone) => (
              <button
                key={tone.id}
                type="button"
                onClick={() => onSelectFrame(tone.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  frame === tone.id
                    ? 'border-primary bg-story-blush text-primary'
                    : 'border-border bg-card text-foreground hover:border-primary/40'
                }`}
              >
                <span className={`size-3 rounded-full ${tone.dotClass}`} />
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="button"
            onClick={onClose}
            className="rounded-full px-6 font-bold"
          >
            <Camera className="size-4" />
            Xong
          </Button>
        </div>
      </div>
    </div>
  );
}
