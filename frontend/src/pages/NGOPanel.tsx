import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetNGOProfile } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import NGODashboard from '../components/ngo/NGODashboard';
import DonationRequests from '../components/ngo/DonationRequests';
import { Loader2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { AppUserRole } from '../backend';

export default function NGOPanel() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: ngoProfile, isLoading: ngoLoading } = useGetNGOProfile(
    identity?.getPrincipal().toString() || null
  );

  // Check authorization
  if (userProfile && userProfile.role !== AppUserRole.ngo) {
    navigate({ to: '/' });
    return null;
  }

  // Redirect to setup if not registered
  if (!ngoLoading && !ngoProfile && userProfile?.role === AppUserRole.ngo) {
    navigate({ to: '/ngo-setup' });
    return null;
  }

  if (profileLoading || ngoLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">NGO Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {ngoProfile?.name}</p>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="requests">Donation Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <NGODashboard />
        </TabsContent>

        <TabsContent value="requests">
          <DonationRequests />
        </TabsContent>
      </Tabs>
    </div>
  );
}
