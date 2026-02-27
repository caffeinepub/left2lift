import React, { useState } from 'react';
import { useGetAllDonations, useUpdateDeliveryStatus } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, AlertCircle, Truck, CheckCircle, Package } from 'lucide-react';
import type { FoodDonation } from '../../backend';
import { DeliveryStatus, Variant_pending_pickedUp_rejected_delivered_accepted } from '../../backend';
import { toast } from 'sonner';

function getStatusBadge(status: string) {
  switch (status) {
    case 'pending':
      return <Badge variant="outline">Pending</Badge>;
    case 'accepted':
      return <Badge className="bg-blue-500/10 text-blue-600 border-blue-200">Accepted</Badge>;
    case 'pickedUp':
      return <Badge className="bg-amber-500/10 text-amber-600 border-amber-200">In Transit</Badge>;
    case 'delivered':
      return <Badge className="bg-green-500/10 text-green-600 border-green-200">Delivered</Badge>;
    case 'rejected':
      return <Badge variant="destructive">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getAvailableTransitions(status: string): { value: DeliveryStatus; label: string }[] {
  switch (status) {
    case 'accepted':
      return [{ value: DeliveryStatus.inTransit, label: 'Mark In Transit' }];
    case 'pickedUp':
      return [{ value: DeliveryStatus.delivered, label: 'Mark Delivered' }];
    default:
      return [];
  }
}

export default function DeliveryStatusManager() {
  const { data: donations, isLoading, error, refetch } = useGetAllDonations();
  const updateStatus = useUpdateDeliveryStatus();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusUpdate = async (donationId: string, newStatus: DeliveryStatus) => {
    setUpdatingId(donationId);
    try {
      await updateStatus.mutateAsync({ donationId, newStatus });
      toast.success('Delivery status updated successfully');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const activeDonations = (donations || []).filter(
    (d: FoodDonation) =>
      d.status !== Variant_pending_pickedUp_rejected_delivered_accepted.pending &&
      d.status !== Variant_pending_pickedUp_rejected_delivered_accepted.rejected
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Delivery Status Management</h2>
          <p className="text-sm text-muted-foreground">
            Update delivery statuses for all active donations
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load donations.</AlertDescription>
        </Alert>
      ) : activeDonations.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No active donations to manage.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {activeDonations.map((donation: FoodDonation) => {
            const transitions = getAvailableTransitions(donation.status);
            const isUpdating = updatingId === donation.donationId;

            return (
              <Card key={donation.donationId}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm truncate">
                          {donation.foodType.charAt(0).toUpperCase() + donation.foodType.slice(1)} — {donation.quantityKg} kg
                        </span>
                        {getStatusBadge(donation.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        ID: {donation.donationId}
                      </p>
                      {donation.acceptedByNGO && (
                        <p className="text-xs text-muted-foreground">
                          NGO: {donation.acceptedByNGO.toString().slice(0, 16)}...
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {transitions.length > 0 ? (
                        transitions.map((t) => (
                          <Button
                            key={t.value}
                            size="sm"
                            variant="outline"
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(donation.donationId, t.value)}
                            className="gap-1.5"
                          >
                            {isUpdating ? (
                              <div className="h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : t.value === DeliveryStatus.inTransit ? (
                              <Truck className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle className="h-3.5 w-3.5" />
                            )}
                            {t.label}
                          </Button>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground italic">
                          {donation.status === 'delivered' ? 'Completed' : 'No actions available'}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
