import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useRegisterNGO, useGetNGOProfile } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { AppUserRole, FoodType } from '../backend';

export default function NGOSetup() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: ngoProfile, isLoading: profileLoading } = useGetNGOProfile(identity?.getPrincipal() || null);
  const registerNGO = useRegisterNGO();

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    contact: '',
    capacityKgPerDay: '',
    foodTypes: [] as string[],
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

  // Redirect if already registered
  if (ngoProfile && !profileLoading) {
    navigate({ to: '/ngo' });
    return null;
  }

  // Check authorization
  if (userProfile && userProfile.role !== AppUserRole.ngo) {
    navigate({ to: '/' });
    return null;
  }

  const handleFoodTypeToggle = (foodType: string) => {
    setFormData((prev) => ({
      ...prev,
      foodTypes: prev.foodTypes.includes(foodType)
        ? prev.foodTypes.filter((t) => t !== foodType)
        : [...prev.foodTypes, foodType],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.foodTypes.length === 0) {
      toast.error('Please select at least one food type preference');
      return;
    }

    try {
      await registerNGO.mutateAsync({
        name: formData.name,
        address: formData.address,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        contact: formData.contact,
        preferences: {
          capacityKgPerDay: parseFloat(formData.capacityKgPerDay),
          foodTypes: formData.foodTypes as any[],
        },
      });
      toast.success('NGO registered successfully!');
      navigate({ to: '/ngo' });
    } catch (error) {
      toast.error('Failed to register NGO');
      console.error(error);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">NGO / Trust Registration</CardTitle>
          <CardDescription>Complete your profile to start receiving food donations</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Organization Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  placeholder="e.g., 28.6139"
                  required
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  placeholder="e.g., 77.2090"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="capacityKgPerDay">Daily Capacity (kg per day)</Label>
              <Input
                id="capacityKgPerDay"
                type="number"
                step="0.1"
                value={formData.capacityKgPerDay}
                onChange={(e) => setFormData({ ...formData, capacityKgPerDay: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Food Type Preferences</Label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {foodTypes.map((type) => (
                  <div key={type.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={type.value}
                      checked={formData.foodTypes.includes(type.value)}
                      onCheckedChange={() => handleFoodTypeToggle(type.value)}
                    />
                    <label htmlFor={type.value} className="text-sm cursor-pointer">
                      {type.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="contact">Contact Information</Label>
              <Input
                id="contact"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                placeholder="Phone or Email"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={registerNGO.isPending}>
              {registerNGO.isPending ? 'Registering...' : 'Complete Registration'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
