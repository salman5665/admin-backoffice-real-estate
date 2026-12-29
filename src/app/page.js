import { AdminShell } from '@/components/layout/AdminShell';
import { PropertiesDashboard } from '@/components/properties/PropertiesDashboard';

export default function HomePage() {
  return (
    <AdminShell>
      <PropertiesDashboard />
    </AdminShell>
  );
}
