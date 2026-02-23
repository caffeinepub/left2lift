import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetNGODonations } from '../../hooks/useQueries';
import DonationRequestCard from './DonationRequestCard';
import { Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';
import { Loader2 } from 'lucide-react';

export default function DonationRequests() {
  const { identity } = useInternetIdentity();
  const { data: donations = [], isLoading } = useGetNGODonations(identity?.getPrincipal() || null);

  const pendingDonations = donations.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.pending);
  const inProgressDonations = donations.filter(
    (d) =>
      d.status === Variant_pending_pickedUp_rejected_delivered_accepted.accepted ||
      d.status === Variant_pending_pickedUp_rejected_delivered_accepted.pickedUp
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Pending Requests</h2>
        {pendingDonations.length === 0 ? (
          <p className="text-muted-foreground text-center py-8 bg-card rounded-lg border">No pending requests</p>
        ) : (
          <div className="grid gap-4">
            {pendingDonations.map((donation) => (
              <DonationRequestCard key={donation.donationId} donation={donation} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">In Progress</h2>
        {inProgressDonations.length === 0 ? (
          <p className="text-muted-foreground text-center py-8 bg-card rounded-lg border">No donations in progress</p>
        ) : (
          <div className="grid gap-4">
            {inProgressDonations.map((donation) => (
              <DonationRequestCard key={donation.donationId} donation={donation} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
