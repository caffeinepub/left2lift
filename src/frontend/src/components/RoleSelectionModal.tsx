import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { AppUserRole } from '../backend';
import { Building2, Heart, Truck, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function RoleSelectionModal() {
  const [selectedRole, setSelectedRole] = useState<AppUserRole | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const saveProfile = useSaveCallerUserProfile();

  const roles = [
    {
      value: AppUserRole.hotel,
      label: 'Hotel / Restaurant',
      description: 'Donate surplus food to help those in need',
      icon: Building2,
      color: 'text-green-600',
    },
    {
      value: AppUserRole.ngo,
      label: 'NGO / Trust',
      description: 'Receive food donations for your community',
      icon: Heart,
      color: 'text-orange-600',
    },
    {
      value: AppUserRole.volunteer,
      label: 'Delivery Volunteer',
      description: 'Help transport food from donors to recipients',
      icon: Truck,
      color: 'text-blue-600',
    },
    {
      value: AppUserRole.admin,
      label: 'Administrator',
      description: 'Manage platform operations and monitor safety',
      icon: Shield,
      color: 'text-purple-600',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || !name || !contact) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        name,
        role: selectedRole,
        contact,
      });
      toast.success('Profile created successfully!');
    } catch (error) {
      toast.error('Failed to create profile');
      console.error(error);
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Welcome to Left2Lift</DialogTitle>
          <DialogDescription>
            Select your role to get started with reducing food waste and fighting hunger
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    selectedRole === role.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <Icon className={`w-8 h-8 mb-2 ${role.color}`} />
                  <h3 className="font-semibold mb-1">{role.label}</h3>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </button>
              );
            })}
          </div>

          {selectedRole && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div>
                <Label htmlFor="name">Full Name / Organization Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="contact">Contact (Email or Phone)</Label>
                <Input
                  id="contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Enter contact information"
                  required
                />
              </div>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={!selectedRole || saveProfile.isPending}>
            {saveProfile.isPending ? 'Creating Profile...' : 'Continue'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
