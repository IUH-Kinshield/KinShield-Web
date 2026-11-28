'use client';

import { BookHeart } from 'lucide-react';
import { ProfileSafetyContacts } from '@/features/profile/components/ProfileSafetyContacts';
import { useAppWorkspace } from '@/features/workspace/AppWorkspaceContext';

export default function AppContactsPage() {
  const {
    extras,
    addEmergencyContact,
    removeEmergencyContact,
    addTrustedAccount,
    removeTrustedAccount,
  } = useAppWorkspace();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
          <BookHeart className="size-3.5" />
          Kho an toàn gia đình
        </p>
        <h1 className="font-serif text-3xl font-extrabold text-foreground">
          Danh bạ Khẩn cấp &amp; Sổ STK Tin cậy
        </h1>
        <p className="text-sm text-muted-foreground">
          Lưu sẵn số người thân, đường dây nóng chống lừa đảo Việt Nam và tài khoản ngân hàng người
          nhà để đối chiếu tức thì.
        </p>
      </div>

      <ProfileSafetyContacts
        emergencyContacts={extras.emergencyContacts}
        trustedAccounts={extras.trustedAccounts}
        largeText={extras.preferences.largeTextMode}
        onAddEmergencyContact={addEmergencyContact}
        onRemoveEmergencyContact={removeEmergencyContact}
        onAddTrustedAccount={addTrustedAccount}
        onRemoveTrustedAccount={removeTrustedAccount}
      />
    </div>
  );
}
