import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { FoodDonation, Variant_safe_unsafe } from '../../backend';

interface SpoilagePredictionResultProps {
  donation: FoodDonation;
}

export default function SpoilagePredictionResult({ donation }: SpoilagePredictionResultProps) {
  const { spoilagePrediction } = donation;
  const isSafe = spoilagePrediction.safetyStatus === Variant_safe_unsafe.safe;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img src="/assets/generated/food-safety-icon.dim_128x128.png" alt="Food Safety" className="w-8 h-8" />
          AI Safety Check Result
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isSafe ? (
          <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <AlertDescription className="ml-2">
              <div className="space-y-2">
                <p className="font-semibold text-green-900 dark:text-green-100">Food is Safe for Donation</p>
                <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                  <Clock className="w-4 h-4" />
                  <span>
                    Remaining Safe Hours: <strong>{Number(spoilagePrediction.remainingSafeHours)} hours</strong>
                  </span>
                </div>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Your donation has been submitted and will be matched with a nearby NGO.
                </p>
              </div>
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="border-red-500 bg-red-50 dark:bg-red-950">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <AlertDescription className="ml-2">
              <div className="space-y-2">
                <p className="font-semibold text-red-900 dark:text-red-100">Food Safety Warning</p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  This food has been flagged as potentially unsafe for donation based on storage time and conditions.
                  For food safety, we cannot proceed with this donation.
                </p>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
