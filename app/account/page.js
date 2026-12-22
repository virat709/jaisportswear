import RoleGuard from '../../components/RoleGuard';
import CustomerDashboard from '../../components/dashboards/CustomerDashboard';

export default function AccountPage() {
  return (
    <RoleGuard allowedRoles={['customer']}>
      <CustomerDashboard />
    </RoleGuard>
  );
}
