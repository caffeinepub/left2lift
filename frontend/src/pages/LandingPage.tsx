import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Heart,
  Truck,
  ShieldCheck,
  ArrowRight,
  Leaf,
  Users,
  BarChart3,
  LogIn,
  LogOut,
  Loader2,
} from 'lucide-react';

export default function LandingPage() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        if (error?.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: "url('/assets/generated/hero-banner.dim_1200x600.png')" }}
        />
        <div className="relative container mx-auto px-4 py-20 md:py-32 text-center">
          <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 px-4 py-1.5">
            <Leaf className="h-3.5 w-3.5 mr-1.5" />
            Fighting Food Waste Together
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Bridge the Gap Between
            <br />
            <span className="text-primary">Food Surplus &amp; Need</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            FoodBridge connects hotels with surplus food to NGOs that need it most, with
            AI-powered spoilage prediction and real-time delivery tracking.
          </p>

          {/* Login Button — stable min-width prevents layout shift */}
          <div className="flex items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="min-w-[180px] gap-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Logging in...</span>
                </>
              ) : isAuthenticated ? (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Get Started</span>
                </>
              )}
            </Button>

            {isAuthenticated && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate({ to: '/app' })}
                className="gap-2"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How FoodBridge Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A seamless platform connecting every stakeholder in the food donation chain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Building2,
                title: 'Hotels',
                description: 'Submit surplus food with AI-powered spoilage prediction.',
                color: 'text-blue-500',
                bg: 'bg-blue-500/10',
              },
              {
                icon: Heart,
                title: 'NGOs',
                description: 'Receive matched donations based on capacity and food preferences.',
                color: 'text-green-500',
                bg: 'bg-green-500/10',
              },
              {
                icon: Truck,
                title: 'Volunteers',
                description: 'Pick up and deliver food with route guidance.',
                color: 'text-amber-500',
                bg: 'bg-amber-500/10',
              },
              {
                icon: ShieldCheck,
                title: 'Admins',
                description: 'Monitor the platform and manage delivery statuses.',
                color: 'text-purple-500',
                bg: 'bg-purple-500/10',
              },
            ].map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm">
                <CardContent className="pt-6">
                  <div className={`p-3 ${feature.bg} rounded-xl w-fit mb-4`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { icon: Users, value: '500+', label: 'Active Partners', color: 'text-primary' },
              { icon: Leaf, value: '10,000 kg', label: 'Food Saved Monthly', color: 'text-green-500' },
              { icon: BarChart3, value: '98%', label: 'Delivery Success Rate', color: 'text-amber-500' },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-3">
                <div className="p-4 bg-muted rounded-2xl">
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
                <p className="text-4xl font-bold">{stat.value}</p>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
