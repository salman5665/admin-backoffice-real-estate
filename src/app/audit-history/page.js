import { AdminShell } from '@/components/layout/AdminShell';
import { AuditHistoryView } from '@/components/audit/AuditHistoryView';

export default function AuditHistoryPage() {
  return (
    <AdminShell>
      <AuditHistoryView />
    </AdminShell>
  );
}
