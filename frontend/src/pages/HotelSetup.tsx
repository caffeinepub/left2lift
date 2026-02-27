import React, { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useRegisterHotel } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import AddressAutocomplete from '../components/shared/AddressAutocomplete';

export default function HotelSetup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    address: '',
    latitude: 0,
    longitude: 0,
    contact: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const registerHotel = useRegisterHotel();

  const handleAddressChange = (result: { address: string; latitude: number; longitude: number }) => {
    setForm((prev) => ({
      ...prev,
      address: result.address,
      latitude: result.latitude,
      longitude: result.longitude,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim()) {
      setError('Hotel name is required.');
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

    try {
      await registerHotel.mutateAsync({
        name: form.name.trim(),
        address: form.address.trim(),
        latitude: form.latitude,
        longitude: form.longitude,
        contact: form.contact.trim(),
      });
      setSuccess(true);
      setTimeout(() => navigate({ to: '/hotel' }), 1500);
    } catch (err: any) {
      setError(err?.message || 'Failed to register hotel. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-lg">
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Hotel Registered!</h2>
            <p className="text-muted-foreground">Your hotel profile has been set up successfully.</p>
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
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Hotel Setup</CardTitle>
              <CardDescription>Register your hotel to start donating food</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Hotel Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Grand Palace Hotel"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <AddressAutocomplete
                value={form.address}
                onChange={handleAddressChange}
                placeholder="Search for your hotel address..."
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

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={registerHotel.isPending}>
              {registerHotel.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                'Register Hotel'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
