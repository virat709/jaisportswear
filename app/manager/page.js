import RoleGuard from '../../components/RoleGuard';
import ManagerDashboard from '../../components/dashboards/ManagerDashboard';

export default function ManagerPage() {
  return (
    <RoleGuard allowedRoles={['manager', 'owner']}>
      <ManagerDashboard mode="request" />
    </RoleGuard>
  );
}
