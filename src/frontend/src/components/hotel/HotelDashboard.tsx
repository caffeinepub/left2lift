import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetHotelDonations, useGetHotelFeedbacks } from '../../hooks/useQueries';
import StatsCard from '../shared/StatsCard';
import { Package, Weight, CheckCircle, Users, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';

export default function HotelDashboard() {
  const { identity } = useInternetIdentity();
  const { data: donations = [], isLoading } = useGetHotelDonations(identity?.getPrincipal() || null);
  const { data: feedbacks = [] } = useGetHotelFeedbacks(identity?.getPrincipal() || null);

  const totalDonations = donations.length;
  const totalKg = donations.reduce((sum, d) => sum + d.quantityKg, 0);
  const completedDeliveries = donations.filter((d) => d.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered).length;
  const peopleFed = Math.floor(totalKg / 0.5);

  const averageRating =
    feedbacks.length > 0 ? feedbacks.reduce((sum, f) => sum + Number(f.rating), 0) / feedbacks.length : 0;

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
          backgroundImage: 'url(/assets/generated/hotel-dashboard-bg.dim_800x400.png)',
          backgroundBlendMode: 'overlay',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
        }}
      >
        <div className="relative z-10 text-white">
          <h2 className="text-3xl font-bold mb-2">Your Impact</h2>
          <p className="text-gray-200">Track your contribution to reducing food waste</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Package} label="Total Donations" value={totalDonations} iconColor="text-green-600" />
        <StatsCard icon={Weight} label="Total Donated" value={totalKg.toFixed(1)} unit="kg" iconColor="text-orange-600" />
        <StatsCard icon={CheckCircle} label="Completed" value={completedDeliveries} iconColor="text-blue-600" />
        <StatsCard icon={Users} label="People Fed" value={peopleFed} iconColor="text-purple-600" />
      </div>

      {/* Average Rating */}
      {feedbacks.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Star className="w-8 h-8 text-orange-500 fill-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
                <p className="text-2xl font-bold">{averageRating.toFixed(1)} / 5</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
                  <TableHead>Food Type</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Safe Hours</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.map((donation) => {
                  const feedback = feedbacks.find((f) => f.donationId === donation.donationId);
                  return (
                    <TableRow key={donation.donationId}>
                      <TableCell>{new Date(Number(donation.timestamp) / 1000000).toLocaleDateString()}</TableCell>
                      <TableCell className="capitalize">{donation.foodType}</TableCell>
                      <TableCell>{donation.quantityKg} kg</TableCell>
                      <TableCell>{Number(donation.spoilagePrediction.remainingSafeHours)}h</TableCell>
                      <TableCell>{getStatusBadge(donation.status)}</TableCell>
                      <TableCell>
                        {feedback ? (
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-orange-500 fill-orange-500" />
                            <span>{Number(feedback.rating)}</span>
                          </div>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
