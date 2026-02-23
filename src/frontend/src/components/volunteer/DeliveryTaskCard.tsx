import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useGetHotelProfile, useGetNGOProfile, useUpdateDonationStatus } from '../../hooks/useQueries';
import { FoodDonation, Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';
import { MapPin, Navigation, Clock, Package } from 'lucide-react';
import { toast } from 'sonner';

interface DeliveryTaskCardProps {
  delivery: FoodDonation;
}

export default function DeliveryTaskCard({ delivery }: DeliveryTaskCardProps) {
  const { data: hotelProfile } = useGetHotelProfile(delivery.hotelId);
  const { data: ngoProfile } = useGetNGOProfile(delivery.matchedNGO || null);
  const updateStatus = useUpdateDonationStatus();

  // Calculate distance using Haversine formula
  const calculateDistance = () => {
    if (!hotelProfile || !ngoProfile) return 0;

    const R = 6371; // Earth's radius in km
    const dLat = ((ngoProfile.latitude - hotelProfile.latitude) * Math.PI) / 180;
    const dLon = ((ngoProfile.longitude - hotelProfile.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((hotelProfile.latitude * Math.PI) / 180) *
        Math.cos((ngoProfile.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const distance = calculateDistance();
  const estimatedTime = Math.ceil(distance * 2); // Rough estimate: 2 minutes per km

  const handleMarkPickedUp = async () => {
    try {
      await updateStatus.mutateAsync({
        donationId: delivery.donationId,
        newStatus: Variant_pending_pickedUp_rejected_delivered_accepted.pickedUp,
      });
      toast.success('Marked as picked up!');
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const handleMarkDelivered = async () => {
    try {
      await updateStatus.mutateAsync({
        donationId: delivery.donationId,
        newStatus: Variant_pending_pickedUp_rejected_delivered_accepted.delivered,
      });
      toast.success('Delivery completed!');
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const isAccepted = delivery.status === Variant_pending_pickedUp_rejected_delivered_accepted.accepted;
  const isPickedUp = delivery.status === Variant_pending_pickedUp_rejected_delivered_accepted.pickedUp;
  const isDelivered = delivery.status === Variant_pending_pickedUp_rejected_delivered_accepted.delivered;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Delivery Task
            </CardTitle>
            <Badge className="mt-2 capitalize">{delivery.foodType}</Badge>
          </div>
          <img src="/assets/generated/route-icon.dim_128x128.png" alt="Route" className="w-12 h-12" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Quantity</p>
            <p className="font-semibold">{delivery.quantityKg} kg</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Safe Hours
            </p>
            <p className="font-semibold">{Number(delivery.spoilagePrediction.remainingSafeHours)}h</p>
          </div>
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1 mb-1">
              <MapPin className="w-4 h-4 text-green-600" />
              Pickup Location
            </p>
            <p className="text-sm font-medium">{hotelProfile?.name || 'Loading...'}</p>
            <p className="text-sm text-muted-foreground">{hotelProfile?.address || 'Loading...'}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground flex items-center gap-1 mb-1">
              <MapPin className="w-4 h-4 text-orange-600" />
              Delivery Location
            </p>
            <p className="text-sm font-medium">{ngoProfile?.name || 'Loading...'}</p>
            <p className="text-sm text-muted-foreground">{ngoProfile?.address || 'Loading...'}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
          <Navigation className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-sm text-muted-foreground">Distance & Time</p>
            <p className="font-semibold">
              {distance.toFixed(1)} km • ~{estimatedTime} mins
            </p>
          </div>
        </div>

        {isAccepted && (
          <Button onClick={handleMarkPickedUp} disabled={updateStatus.isPending} className="w-full bg-orange-600 hover:bg-orange-700">
            Mark as Picked Up
          </Button>
        )}

        {isPickedUp && (
          <Button onClick={handleMarkDelivered} disabled={updateStatus.isPending} className="w-full bg-green-600 hover:bg-green-700">
            Mark as Delivered
          </Button>
        )}

        {isDelivered && (
          <Badge variant="outline" className="w-full justify-center py-2">
            Completed
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
