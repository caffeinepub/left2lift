import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useSubmitFoodDonation } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';
import { FoodType, StorageCondition } from '../../backend';
import { Utensils } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { CheckCircle, XCircle } from 'lucide-react';

export default function FoodUploadForm() {
  const { identity } = useInternetIdentity();
  const submitDonation = useSubmitFoodDonation();
  const [submissionResult, setSubmissionResult] = useState<any>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identity) {
      toast.error('Please login first');
      return;
    }

    try {
      const result = await submitDonation.mutateAsync({
        foodType: formData.foodType as FoodType,
        quantityKg: parseFloat(formData.quantityKg),
        hoursSinceCooked: BigInt(formData.hoursSinceCooked),
        storageCondition: formData.storageCondition as StorageCondition,
        pickupDeadline: BigInt(new Date(formData.pickupDeadline).getTime() * 1000000),
      });

      setSubmissionResult(result);
      toast.success('Food donation submitted successfully!');

      setFormData({
        foodType: '',
        quantityKg: '',
        hoursSinceCooked: '',
        storageCondition: '',
        pickupDeadline: '',
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit donation');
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
              <Select
                value={formData.foodType}
                onValueChange={(value) => setFormData({ ...formData, foodType: value })}
              >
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

      {submissionResult && (
        <Card>
          <CardHeader>
            <CardTitle>Submission Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert
              variant={
                submissionResult.spoilageStatus.safetyStatus === 'safe' ? 'default' : 'destructive'
              }
            >
              <div className="flex items-center gap-2">
                {submissionResult.spoilageStatus.safetyStatus === 'safe' ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <XCircle className="w-5 h-5" />
                )}
                <AlertDescription>
                  <strong>Safety Status:</strong>{' '}
                  {submissionResult.spoilageStatus.safetyStatus === 'safe' ? 'Safe' : 'Unsafe'}
                  <br />
                  <strong>Remaining Safe Hours:</strong>{' '}
                  {Number(submissionResult.spoilageStatus.remainingSafeHours)}h
                </AlertDescription>
              </div>
            </Alert>

            {submissionResult.matchedNGOs.length > 0 ? (
              <Alert>
                <CheckCircle className="w-5 h-5" />
                <AlertDescription>
                  <strong>Matched to {submissionResult.matchedNGOs.length} NGO(s)</strong>
                  <br />
                  Your donation has been sent to matching NGOs for review.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <XCircle className="w-5 h-5" />
                <AlertDescription>
                  No matching NGOs found. This could be due to capacity limits, food type
                  preferences, or distance constraints.
                </AlertDescription>
              </Alert>
            )}

            <p className="text-sm text-muted-foreground">
              Donation ID: {submissionResult.donationId}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
