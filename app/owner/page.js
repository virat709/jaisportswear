import RoleGuard from '../../components/RoleGuard';
import OwnerDashboard from '../../components/dashboards/OwnerDashboard';

export default function OwnerPage() {
  return (
    <RoleGuard allowedRoles={['owner']}>
      <OwnerDashboard />
    </RoleGuard>
  );
}
