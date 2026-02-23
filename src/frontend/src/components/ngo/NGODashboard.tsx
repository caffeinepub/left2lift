import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetNGODonations, useGetHotelProfile } from '../../hooks/useQueries';
import StatsCard from '../shared/StatsCard';
import { Package, Weight, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';

export default function NGODashboard() {
  const { identity } = useInternetIdentity();
  const { data: donations = [], isLoading } = useGetNGODonations(identity?.getPrincipal() || null);

  const acceptedOrDelivered = donations.filter(
    (d) =>
      d.status === Variant_pending_pickedUp_rejected_delivered_accepted.accepted ||
      d.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered
  );

  const totalReceived = acceptedOrDelivered.length;
  const totalKg = acceptedOrDelivered.reduce((sum, d) => sum + d.quantityKg, 0);
  const peopleServed = Math.floor(totalKg / 0.5);

  const getStatusBadge = (status: any) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      accepted: 'default',
      rejected: 'destructive',
      pickedUp: 'default',
      delivered: 'outline',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div
        className="relative rounded-lg p-8 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/assets/generated/ngo-dashboard-bg.dim_800x400.png)',
          backgroundBlendMode: 'overlay',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
        }}
      >
        <div className="relative z-10 text-white">
          <h2 className="text-3xl font-bold mb-2">Community Impact</h2>
          <p className="text-gray-200">Track donations received and people served</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard icon={Package} label="Donations Received" value={totalReceived} iconColor="text-green-600" />
        <StatsCard icon={Weight} label="Total Received" value={totalKg.toFixed(1)} unit="kg" iconColor="text-orange-600" />
        <StatsCard icon={Users} label="People Served" value={peopleServed} iconColor="text-blue-600" />
      </div>

      {/* Donation History */}
      <Card>
        <CardHeader>
          <CardTitle>Donation History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">Loading...</p>
          ) : donations.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No donations yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Hotel</TableHead>
                  <TableHead>Food Type</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.map((donation) => (
                  <TableRow key={donation.donationId}>
                    <TableCell>{new Date(Number(donation.timestamp) / 1000000).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <HotelName hotelId={donation.hotelId} />
                    </TableCell>
                    <TableCell className="capitalize">{donation.foodType}</TableCell>
                    <TableCell>{donation.quantityKg} kg</TableCell>
                    <TableCell>{getStatusBadge(donation.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function HotelName({ hotelId }: { hotelId: any }) {
  const { data: hotelProfile } = useGetHotelProfile(hotelId);
  return <span>{hotelProfile?.name || 'Loading...'}</span>;
}
