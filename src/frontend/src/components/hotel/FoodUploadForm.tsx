import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useSubmitFoodDonation, useGetDonation } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';
import { FoodType, StorageCondition, Variant_pending_pickedUp_rejected_delivered_accepted, Variant_safe_unsafe } from '../../backend';
import SpoilagePredictionResult from './SpoilagePredictionResult';
import { Utensils } from 'lucide-react';

export default function FoodUploadForm() {
  const { identity } = useInternetIdentity();
  const submitDonation = useSubmitFoodDonation();
  const [submittedDonationId, setSubmittedDonationId] = useState<string | null>(null);
  const { data: submittedDonation } = useGetDonation(submittedDonationId);

  const [formData, setFormData] = useState({
    foodType: '',
    quantityKg: '',
    hoursSinceCooked: '',
    storageCondition: '',
    pickupDeadline: '',
  });

  const foodTypes = [
    { value: FoodType.rice, label: 'Rice' },
    { value: FoodType.curry, label: 'Curry' },
    { value: FoodType.bread, label: 'Bread' },
    { value: FoodType.desserts, label: 'Desserts' },
    { value: FoodType.meat, label: 'Meat' },
    { value: FoodType.vegetables, label: 'Vegetables' },
    { value: FoodType.dairy, label: 'Dairy' },
    { value: FoodType.seafood, label: 'Seafood' },
    { value: FoodType.beverages, label: 'Beverages' },
  ];

  const storageConditions = [
    { value: StorageCondition.refrigerated, label: 'Refrigerated' },
    { value: StorageCondition.roomTemperature, label: 'Room Temperature' },
    { value: StorageCondition.hot, label: 'Hot' },
  ];

  // Simple spoilage prediction logic
  const predictSpoilage = (foodType: string, storage: string, hours: number) => {
    let baseHours = 24;

    // Adjust based on food type
    if (foodType === FoodType.dairy || foodType === FoodType.seafood) {
      baseHours = 12;
    } else if (foodType === FoodType.meat) {
      baseHours = 18;
    } else if (foodType === FoodType.bread || foodType === FoodType.desserts) {
      baseHours = 48;
    }

    // Adjust based on storage
    if (storage === StorageCondition.refrigerated) {
      baseHours *= 1.5;
    } else if (storage === StorageCondition.hot) {
      baseHours *= 0.5;
    }

    const remainingHours = Math.max(0, baseHours - hours);
    const isSafe = remainingHours > 2;

    return {
      safetyStatus: isSafe ? Variant_safe_unsafe.safe : Variant_safe_unsafe.unsafe,
      remainingSafeHours: BigInt(Math.floor(remainingHours)),
      predictedAt: BigInt(Date.now() * 1000000),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identity) {
      toast.error('Please login first');
      return;
    }

    const prediction = predictSpoilage(
      formData.foodType,
      formData.storageCondition,
      parseInt(formData.hoursSinceCooked)
    );

    const donationId = `donation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      await submitDonation.mutateAsync({
        donationId,
        hotelId: identity.getPrincipal(),
        foodType: formData.foodType as any,
        quantityKg: parseFloat(formData.quantityKg),
        hoursSinceCooked: BigInt(formData.hoursSinceCooked),
        storageCondition: formData.storageCondition as any,
        pickupDeadline: BigInt(new Date(formData.pickupDeadline).getTime() * 1000000),
        timestamp: BigInt(Date.now() * 1000000),
        spoilagePrediction: prediction,
        status: Variant_pending_pickedUp_rejected_delivered_accepted.pending,
      });

      setSubmittedDonationId(donationId);
      toast.success('Food donation submitted successfully!');

      // Reset form
      setFormData({
        foodType: '',
        quantityKg: '',
        hoursSinceCooked: '',
        storageCondition: '',
        pickupDeadline: '',
      });
    } catch (error) {
      toast.error('Failed to submit donation');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
              <Utensils className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <CardTitle>Donate Surplus Food</CardTitle>
              <CardDescription>Help reduce waste and feed those in need</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="foodType">Food Type</Label>
              <Select value={formData.foodType} onValueChange={(value) => setFormData({ ...formData, foodType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select food type" />
                </SelectTrigger>
                <SelectContent>
                  {foodTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantityKg">Quantity (kg)</Label>
              <Input
                id="quantityKg"
                type="number"
                step="0.1"
                value={formData.quantityKg}
                onChange={(e) => setFormData({ ...formData, quantityKg: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="hoursSinceCooked">Hours Since Cooked</Label>
              <Input
                id="hoursSinceCooked"
                type="number"
                value={formData.hoursSinceCooked}
                onChange={(e) => setFormData({ ...formData, hoursSinceCooked: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="storageCondition">Storage Condition</Label>
              <Select
                value={formData.storageCondition}
                onValueChange={(value) => setFormData({ ...formData, storageCondition: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select storage condition" />
                </SelectTrigger>
                <SelectContent>
                  {storageConditions.map((condition) => (
                    <SelectItem key={condition.value} value={condition.value}>
                      {condition.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="pickupDeadline">Pickup Deadline</Label>
              <Input
                id="pickupDeadline"
                type="datetime-local"
                value={formData.pickupDeadline}
                onChange={(e) => setFormData({ ...formData, pickupDeadline: e.target.value })}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitDonation.isPending}>
              {submitDonation.isPending ? 'Submitting...' : 'Submit Donation'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {submittedDonation && <SpoilagePredictionResult donation={submittedDonation} />}
    </div>
  );
}
