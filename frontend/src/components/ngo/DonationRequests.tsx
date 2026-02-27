import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetNGODonationRequests } from '../../hooks/useQueries';
import DonationRequestCard from './DonationRequestCard';
import { Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

export default function DonationRequests() {
  const { identity } = useInternetIdentity();
  const { data: donations = [], isLoading, error } = useGetNGODonationRequests();

  useEffect(() => {
    if (identity) {
      console.log('NGO Principal ID:', identity.getPrincipal().toString());
    }
  }, [identity]);

  useEffect(() => {
    console.log('Donations received:', donations);
  }, [donations]);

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

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Error loading donation requests: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Pending Requests</h2>
        {pendingDonations.length === 0 ? (
          <div className="text-center py-8 bg-card rounded-lg border">
            <p className="text-muted-foreground">No pending donation requests matched to your NGO</p>
            <p className="text-sm text-muted-foreground mt-2">
              Donations will appear here when hotels submit requests that match your preferences
            </p>
          </div>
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
          <div className="text-center py-8 bg-card rounded-lg border">
            <p className="text-muted-foreground">No donations in progress</p>
            <p className="text-sm text-muted-foreground mt-2">
              Accepted donations will appear here until they are delivered
            </p>
          </div>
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
