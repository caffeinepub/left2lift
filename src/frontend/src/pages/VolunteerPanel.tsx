import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetVolunteerProfile, useGetVolunteerDeliveries } from '../hooks/useQueries';
import DeliveryTaskCard from '../components/volunteer/DeliveryTaskCard';
import { Loader2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { AppUserRole, Variant_pending_pickedUp_rejected_delivered_accepted } from '../backend';

export default function VolunteerPanel() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: volunteerProfile, isLoading: profileLoading } = useGetVolunteerProfile(identity?.getPrincipal() || null);
  const { data: deliveries = [], isLoading: deliveriesLoading } = useGetVolunteerDeliveries(identity?.getPrincipal() || null);

  // Check authorization
  if (userProfile && userProfile.role !== AppUserRole.volunteer) {
    navigate({ to: '/' });
    return null;
  }

  // Redirect to setup if not registered
  if (!profileLoading && !volunteerProfile) {
    navigate({ to: '/volunteer-setup' });
    return null;
  }

  if (profileLoading || deliveriesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const assignedDeliveries = deliveries.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.accepted);
  const inTransit = deliveries.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.pickedUp);
  const completed = deliveries.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Delivery Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {volunteerProfile?.name}</p>
      </div>

      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Assigned Deliveries</h2>
          {assignedDeliveries.length === 0 ? (
            <p className="text-muted-foreground text-center py-8 bg-card rounded-lg border">No assigned deliveries</p>
          ) : (
            <div className="grid gap-4">
              {assignedDeliveries.map((delivery) => (
                <DeliveryTaskCard key={delivery.donationId} delivery={delivery} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">In Transit</h2>
          {inTransit.length === 0 ? (
            <p className="text-muted-foreground text-center py-8 bg-card rounded-lg border">No deliveries in transit</p>
          ) : (
            <div className="grid gap-4">
              {inTransit.map((delivery) => (
                <DeliveryTaskCard key={delivery.donationId} delivery={delivery} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Completed</h2>
          {completed.length === 0 ? (
            <p className="text-muted-foreground text-center py-8 bg-card rounded-lg border">No completed deliveries</p>
          ) : (
            <div className="grid gap-4">
              {completed.map((delivery) => (
                <DeliveryTaskCard key={delivery.donationId} delivery={delivery} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
