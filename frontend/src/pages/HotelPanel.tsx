import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetHotelProfile } from '../hooks/useQueries';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import HotelDashboard from '../components/hotel/HotelDashboard';
import FoodUploadForm from '../components/hotel/FoodUploadForm';
import { Loader2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { AppUserRole } from '../backend';

export default function HotelPanel() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: hotelProfile, isLoading } = useGetHotelProfile(
    identity?.getPrincipal().toString() || null
  );

  // Check authorization
  if (userProfile && userProfile.role !== AppUserRole.hotel) {
    navigate({ to: '/' });
    return null;
  }

  // Redirect to setup if not registered
  if (!isLoading && !hotelProfile) {
    navigate({ to: '/hotel-setup' });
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
        <h1 className="text-3xl font-bold mb-2">Hotel Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {hotelProfile?.name}</p>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="donate">Donate Food</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <HotelDashboard />
        </TabsContent>

        <TabsContent value="donate">
          <FoodUploadForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
