import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import SystemAnalytics from '../components/admin/SystemAnalytics';
import UserManagementTable from '../components/admin/UserManagementTable';
import FoodSafetyMonitoring from '../components/admin/FoodSafetyMonitoring';
import { Loader2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { AppUserRole } from '../backend';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { data: userProfile, isLoading } = useGetCallerUserProfile();

  // Check authorization
  if (!isLoading && userProfile && userProfile.role !== AppUserRole.admin) {
    navigate({ to: '/' });
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform management and monitoring</p>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="safety">Food Safety</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics">
          <SystemAnalytics />
        </TabsContent>

        <TabsContent value="users">
          <UserManagementTable />
        </TabsContent>

        <TabsContent value="safety">
          <FoodSafetyMonitoring />
        </TabsContent>
      </Tabs>
    </div>
  );
}
