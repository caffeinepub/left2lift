import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useRegisterVolunteer, useGetVolunteerProfile } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { AppUserRole } from '../backend';

export default function VolunteerSetup() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: volunteerProfile, isLoading: profileLoading } = useGetVolunteerProfile(identity?.getPrincipal() || null);
  const registerVolunteer = useRegisterVolunteer();

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
  });

  // Redirect if already registered
  if (volunteerProfile && !profileLoading) {
    navigate({ to: '/volunteer' });
    return null;
  }

  // Check authorization
  if (userProfile && userProfile.role !== AppUserRole.volunteer) {
    navigate({ to: '/' });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await registerVolunteer.mutateAsync({
        name: formData.name,
        contact: formData.contact,
      });
      toast.success('Volunteer registered successfully!');
      navigate({ to: '/volunteer' });
    } catch (error) {
      toast.error('Failed to register volunteer');
      console.error(error);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Delivery Volunteer Registration</CardTitle>
          <CardDescription>Complete your profile to start helping with food deliveries</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="contact">Contact Information</Label>
              <Input
                id="contact"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="Phone or Email"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={registerVolunteer.isPending}>
              {registerVolunteer.isPending ? 'Registering...' : 'Complete Registration'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
