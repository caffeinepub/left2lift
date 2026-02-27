import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useRegisterNGO } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Heart, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import AddressAutocomplete from '../components/shared/AddressAutocomplete';
import { FoodType } from '../backend';

const FOOD_TYPE_OPTIONS: { value: FoodType; label: string }[] = [
  { value: FoodType.rice, label: 'Rice' },
  { value: FoodType.curry, label: 'Curry' },
  { value: FoodType.bread, label: 'Bread' },
  { value: FoodType.desserts, label: 'Desserts' },
  { value: FoodType.vegetables, label: 'Vegetables' },
  { value: FoodType.meat, label: 'Meat' },
  { value: FoodType.seafood, label: 'Seafood' },
  { value: FoodType.dairy, label: 'Dairy' },
  { value: FoodType.beverages, label: 'Beverages' },
];

export default function NGOSetup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    address: '',
    latitude: 0,
    longitude: 0,
    contact: '',
    capacityKgPerDay: '',
    selectedFoodTypes: [] as FoodType[],
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const registerNGO = useRegisterNGO();

  const handleAddressChange = (result: { address: string; latitude: number; longitude: number }) => {
    setForm((prev) => ({
      ...prev,
      address: result.address,
      latitude: result.latitude,
      longitude: result.longitude,
    }));
  };

  const toggleFoodType = (ft: FoodType) => {
    setForm((prev) => ({
      ...prev,
      selectedFoodTypes: prev.selectedFoodTypes.includes(ft)
        ? prev.selectedFoodTypes.filter((f) => f !== ft)
        : [...prev.selectedFoodTypes, ft],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('NGO name is required.');
      return;
    }
    if (!form.address.trim()) {
      setError('Please select an address from the suggestions.');
      return;
    }
    if (!form.contact.trim()) {
      setError('Contact information is required.');
      return;
    }
    if (!form.capacityKgPerDay || isNaN(Number(form.capacityKgPerDay))) {
      setError('Please enter a valid daily capacity.');
      return;
    }
    if (form.selectedFoodTypes.length === 0) {
      setError('Please select at least one food type.');
      return;
    }

    try {
      await registerNGO.mutateAsync({
        name: form.name.trim(),
        address: form.address.trim(),
        latitude: form.latitude,
        longitude: form.longitude,
        contact: form.contact.trim(),
        preferences: {
          capacityKgPerDay: Number(form.capacityKgPerDay),
          foodTypes: form.selectedFoodTypes,
        },
      });
      setSuccess(true);
      setTimeout(() => navigate({ to: '/ngo' }), 1500);
    } catch (err: any) {
      setError(err?.message || 'Failed to register NGO. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-lg">
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">NGO Registered!</h2>
            <p className="text-muted-foreground">Your NGO profile has been set up successfully.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-lg">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Heart className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>NGO Setup</CardTitle>
              <CardDescription>Register your NGO to receive food donations</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">NGO Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. City Food Bank"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <AddressAutocomplete
                value={form.address}
                onChange={handleAddressChange}
                placeholder="Search for your NGO address..."
              />
              {form.latitude !== 0 && form.longitude !== 0 && (
                <p className="text-xs text-muted-foreground">
                  📍 Location captured: {form.latitude.toFixed(4)}, {form.longitude.toFixed(4)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact">Contact Number *</Label>
              <Input
                id="contact"
                value={form.contact}
                onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
                placeholder="e.g. +91 98765 43210"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Daily Capacity (kg) *</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={form.capacityKgPerDay}
                onChange={(e) => setForm((p) => ({ ...p, capacityKgPerDay: e.target.value }))}
                placeholder="e.g. 100"
                required
              />
            </div>

            <div className="space-y-3">
              <Label>Accepted Food Types *</Label>
              <div className="grid grid-cols-3 gap-2">
                {FOOD_TYPE_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`ft-${option.value}`}
                      checked={form.selectedFoodTypes.includes(option.value)}
                      onCheckedChange={() => toggleFoodType(option.value)}
                    />
                    <Label htmlFor={`ft-${option.value}`} className="text-sm cursor-pointer font-normal">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={registerNGO.isPending}>
              {registerNGO.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                'Register NGO'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
