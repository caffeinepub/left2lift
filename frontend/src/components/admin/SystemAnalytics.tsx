import { useGetAllDonations } from '../../hooks/useQueries';
import StatsCard from '../shared/StatsCard';
import { Users, Package, CheckCircle, TrendingDown } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';

export default function SystemAnalytics() {
  const { data: donations = [], isLoading: donationsLoading } = useGetAllDonations();

  if (donationsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalFoodRedistributed = donations
    .filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered)
    .reduce((sum, d) => sum + d.quantityKg, 0);

  const totalDonations = donations.length;
  const totalDelivered = donations.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <img src="/assets/generated/analytics-icon.dim_128x128.png" alt="Analytics" className="w-16 h-16" />
        <div>
          <h2 className="text-2xl font-bold">System Analytics</h2>
          <p className="text-muted-foreground">Platform-wide impact metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard
          icon={TrendingDown}
          label="Food Redistributed"
          value={totalFoodRedistributed.toFixed(1)}
          unit="kg"
          iconColor="text-green-600"
        />
        <StatsCard icon={Package} label="Total Donations" value={totalDonations} iconColor="text-orange-600" />
        <StatsCard
          icon={CheckCircle}
          label="Completed Deliveries"
          value={totalDelivered}
          iconColor="text-purple-600"
        />
      </div>
    </div>
  );
}
