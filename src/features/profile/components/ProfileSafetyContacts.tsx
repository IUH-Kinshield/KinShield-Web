'use client';

import { useState } from 'react';
import {
  Copy,
  Landmark,
  PhoneCall,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  OFFICIAL_VN_HOTLINES,
  validateEmergencyContact,
  validateTrustedAccount,
} from '@/features/profile/profile-extras-logic';
import type { EmergencyContact, TrustedAccount } from '@/features/profile/types';

interface ProfileSafetyContactsProps {
  largeText: boolean;
  emergencyContacts: EmergencyContact[];
  trustedAccounts: TrustedAccount[];
  onAddEmergencyContact: (input: {
    name: string;
    relation: string;
    phone: string;
  }) => void;
  onRemoveEmergencyContact: (id: string) => void;
  onAddTrustedAccount: (input: {
    ownerName: string;
    bankName: string;
    accountNumber: string;
    note: string;
  }) => void;
  onRemoveTrustedAccount: (id: string) => void;
}

export function ProfileSafetyContacts({
  largeText,
  emergencyContacts,
  trustedAccounts,
  onAddEmergencyContact,
  onRemoveEmergencyContact,
  onAddTrustedAccount,
  onRemoveTrustedAccount,
}: ProfileSafetyContactsProps) {
  const [contactName, setContactName] = useState('');
  const [contactRelation, setContactRelation] = useState('Con trai');
  const [contactPhone, setContactPhone] = useState('');

  const [ownerName, setOwnerName] = useState('');
  const [bankName, setBankName] = useState('Vietcombank');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountNote, setAccountNote] = useState('');

  const copyValue = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.error('Trình duyệt không cho phép sao chép tự động.');
    }
  };

  const handleCreateContact = (event: React.FormEvent) => {
    event.preventDefault();
    const error = validateEmergencyContact({
      name: contactName,
      relation: contactRelation,
      phone: contactPhone,
    });
    if (error) {
      toast.error(error);
      return;
    }
    onAddEmergencyContact({
      name: contactName,
      relation: contactRelation,
      phone: contactPhone,
    });
    setContactName('');
    setContactPhone('');
    toast.success('Đã thêm người thân vào danh bạ khẩn cấp!');
  };

  const handleCreateAccount = (event: React.FormEvent) => {
    event.preventDefault();
    const error = validateTrustedAccount({
      ownerName,
      bankName,
      accountNumber,
    });
    if (error) {
      toast.error(error);
      return;
    }
    onAddTrustedAccount({
      ownerName,
      bankName,
      accountNumber,
      note: accountNote,
    });
    setOwnerName('');
    setAccountNumber('');
    setAccountNote('');
    toast.success('Đã lưu tài khoản ngân hàng tin cậy!');
  };

  const bodySize = largeText ? 'text-base' : 'text-sm';

  return (
    <div className="space-y-6">
      {/* Emergency Family Contacts */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
            <PhoneCall className="size-5 text-primary" />
            Danh bạ khẩn cấp gia đình
          </CardTitle>
          <CardDescription className={bodySize}>
            Lưu số điện thoại thật của con cái/người thân để gọi xác minh ngay
            khi gặp cuộc gọi lạ.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form
            onSubmit={handleCreateContact}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-story-blush/60 border border-border p-4"
          >
            <Input
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Tên người thân (VD: Minh)"
              className="h-11 rounded-xl bg-card"
            />
            <Input
              value={contactRelation}
              onChange={(e) => setContactRelation(e.target.value)}
              placeholder="Quan hệ (Con trai, Con gái...)"
              className="h-11 rounded-xl bg-card"
            />
            <div className="flex gap-2">
              <Input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Số điện thoại"
                type="tel"
                className="h-11 flex-1 rounded-xl bg-card"
              />
              <Button type="submit" className="h-11 rounded-xl px-4 font-bold">
                <Plus className="size-4" />
                Thêm
              </Button>
            </div>
          </form>

          {emergencyContacts.length === 0 ? (
            <p className={`text-muted-foreground ${bodySize}`}>
              Chưa có số người thân nào. Hãy thêm ít nhất 1 số để tăng +20 điểm
              an toàn!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {emergencyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-story-sage/60 p-4"
                >
                  <div className="min-w-0">
                    <p className={`font-extrabold text-foreground truncate ${bodySize}`}>
                      {contact.name} •{' '}
                      <span className="text-primary">{contact.relation}</span>
                    </p>
                    <p className="font-mono text-sm font-semibold text-muted-foreground">
                      {contact.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${contact.phone}`}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                    >
                      <PhoneCall className="size-3.5" />
                      Gọi
                    </a>
                    <button
                      type="button"
                      onClick={() => void copyValue(contact.phone, 'số điện thoại')}
                      aria-label={`Sao chép số của ${contact.name}`}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveEmergencyContact(contact.id)}
                      aria-label={`Xóa ${contact.name}`}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Official Vietnam Anti-Scam Hotlines */}
          <div className="space-y-2.5 pt-2 border-t border-border">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
              <ShieldAlert className="size-3.5" />
              Đường dây nóng chính thức Việt Nam
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {OFFICIAL_VN_HOTLINES.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-story-butter/60 p-3.5"
                >
                  <div>
                    <p className="text-xs font-extrabold text-foreground">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {item.note}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-sm font-extrabold text-primary">
                      {item.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyValue(item.phone, item.name)}
                      className="text-xs font-bold text-primary hover:underline cursor-pointer"
                    >
                      Sao chép
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trusted Beneficiaries Book */}
      <Card className="storybook-card rounded-[2rem]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl sm:text-2xl font-extrabold text-foreground">
            <Landmark className="size-5 text-primary" />
            Sổ tài khoản ngân hàng / ví tin cậy
          </CardTitle>
          <CardDescription className={bodySize}>
            Lưu sẵn số tài khoản quen thuộc của người thân để đối chiếu khi nhận
            mã VietQR lạ.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form
            onSubmit={handleCreateAccount}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-story-sky/60 border border-border p-4"
          >
            <Input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Tên chủ tài khoản (VD: Nguyễn Văn Minh)"
              className="h-11 rounded-xl bg-card"
            />
            <Input
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Ngân hàng / Ví (Vietcombank, MoMo...)"
              className="h-11 rounded-xl bg-card"
            />
            <Input
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Số tài khoản / SĐT ví"
              className="h-11 rounded-xl bg-card font-mono"
            />
            <div className="flex gap-2">
              <Input
                value={accountNote}
                onChange={(e) => setAccountNote(e.target.value)}
                placeholder="Ghi chú (tùy chọn)"
                className="h-11 flex-1 rounded-xl bg-card"
              />
              <Button type="submit" className="h-11 rounded-xl px-4 font-bold">
                <Plus className="size-4" />
                Lưu
              </Button>
            </div>
          </form>

          {trustedAccounts.length === 0 ? (
            <p className={`text-muted-foreground ${bodySize}`}>
              Chưa lưu tài khoản tin cậy nào. Lưu STK người nhà để cộng +15 điểm
              an toàn.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trustedAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className={`font-extrabold text-foreground truncate ${bodySize}`}>
                      {acc.ownerName}
                    </p>
                    <p className="text-xs font-bold text-primary">
                      {acc.bankName} •{' '}
                      <span className="font-mono">{acc.accountNumber}</span>
                    </p>
                    {acc.note && (
                      <p className="text-xs text-muted-foreground">{acc.note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void copyValue(acc.accountNumber, 'số tài khoản')}
                      aria-label={`Sao chép STK của ${acc.ownerName}`}
                      className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-secondary text-foreground hover:border-primary/40 cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveTrustedAccount(acc.id)}
                      aria-label={`Xóa STK của ${acc.ownerName}`}
                      className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
