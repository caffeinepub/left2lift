import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useGetHotelProfile, useUpdateDonationStatus, useGetFeedback } from '../../hooks/useQueries';
import { FoodDonation, Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';
import { MapPin, Clock, Package } from 'lucide-react';
import { toast } from 'sonner';
import FeedbackForm from './FeedbackForm';

interface DonationRequestCardProps {
  donation: FoodDonation;
}

export default function DonationRequestCard({ donation }: DonationRequestCardProps) {
  const { data: hotelProfile } = useGetHotelProfile(donation.hotelId);
  const { data: feedback } = useGetFeedback(donation.donationId);
  const updateStatus = useUpdateDonationStatus();

  const handleAccept = async () => {
    try {
      await updateStatus.mutateAsync({
        donationId: donation.donationId,
        newStatus: Variant_pending_pickedUp_rejected_delivered_accepted.accepted,
      });
      toast.success('Donation accepted!');
    } catch (error) {
      toast.error('Failed to accept donation');
      console.error(error);
    }
  };

  const handleReject = async () => {
    try {
      await updateStatus.mutateAsync({
        donationId: donation.donationId,
        newStatus: Variant_pending_pickedUp_rejected_delivered_accepted.rejected,
      });
      toast.success('Donation rejected');
    } catch (error) {
      toast.error('Failed to reject donation');
      console.error(error);
    }
  };

  const isPending = donation.status === Variant_pending_pickedUp_rejected_delivered_accepted.pending;
  const isDelivered = donation.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-green-600" />
              {hotelProfile?.name || 'Loading...'}
            </CardTitle>
            <Badge className="mt-2 capitalize">{donation.foodType}</Badge>
          </div>
          <img src="/assets/generated/food-safety-icon.dim_128x128.png" alt="Safe" className="w-12 h-12" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Quantity</p>
            <p className="font-semibold">{donation.quantityKg} kg</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Safe Hours
            </p>
            <p className="font-semibold">{Number(donation.spoilagePrediction.remainingSafeHours)}h</p>
          </div>
        </div>

        <div>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mb-1">
            <MapPin className="w-4 h-4" />
            Pickup Location
          </p>
          <p className="text-sm">{hotelProfile?.address || 'Loading...'}</p>
        </div>

        {isPending && (
          <div className="flex gap-2">
            <Button onClick={handleAccept} disabled={updateStatus.isPending} className="flex-1 bg-green-600 hover:bg-green-700">
              Accept
            </Button>
            <Button onClick={handleReject} disabled={updateStatus.isPending} variant="outline" className="flex-1">
              Reject
            </Button>
          </div>
        )}

        {isDelivered && !feedback && <FeedbackForm donationId={donation.donationId} />}

        {feedback && (
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-semibold mb-1">Your Feedback</p>
            <p className="text-sm">Rating: {Number(feedback.rating)} / 5</p>
            <p className="text-sm text-muted-foreground">{feedback.comment}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
