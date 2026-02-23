import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '../components/ui/button';
import { ArrowRight, Leaf, Users, TrendingDown, Shield } from 'lucide-react';
import { useEffect } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/app' });
    }
  }, [identity, navigate]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative py-20 px-4 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/assets/generated/hero-banner.dim_1200x600.png)',
          backgroundBlendMode: 'overlay',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
        }}
      >
        <div className="container mx-auto text-center relative z-10">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
            Connecting Surplus Food
            <br />
            <span className="bg-gradient-to-r from-green-400 to-orange-400 bg-clip-text text-transparent">
              With Those in Need
            </span>
          </h1>
          <p className="text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
            AI-powered platform reducing food waste and fighting hunger by connecting hotels, restaurants, and NGOs in
            real-time
          </p>
          <Button size="lg" className="gap-2 text-lg px-8 py-6" onClick={() => navigate({ to: '/app' })}>
            Get Started <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-card/30">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How Left2Lift Works</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={Leaf}
              title="AI Food Safety"
              description="Intelligent spoilage prediction ensures only safe food is redistributed"
              color="text-green-600"
            />
            <FeatureCard
              icon={Users}
              title="Smart Matching"
              description="Automatically connects hotels with nearby NGOs based on capacity and preferences"
              color="text-orange-600"
            />
            <FeatureCard
              icon={TrendingDown}
              title="Route Optimization"
              description="Efficient delivery routes minimize time and maximize freshness"
              color="text-blue-600"
            />
            <FeatureCard
              icon={Shield}
              title="Impact Tracking"
              description="Real-time analytics show your contribution to reducing food waste"
              color="text-purple-600"
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">The Problem We're Solving</h2>
          <p className="text-muted-foreground mb-12 max-w-2xl mx-auto">
            1/3 of food produced globally is wasted while millions sleep hungry every night
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="p-6 rounded-lg bg-card border border-border">
              <p className="text-4xl font-bold text-green-600 mb-2">33%</p>
              <p className="text-muted-foreground">Global Food Waste</p>
            </div>
            <div className="p-6 rounded-lg bg-card border border-border">
              <p className="text-4xl font-bold text-orange-600 mb-2">Millions</p>
              <p className="text-muted-foreground">Tonnes Wasted in India</p>
            </div>
            <div className="p-6 rounded-lg bg-card border border-border">
              <p className="text-4xl font-bold text-blue-600 mb-2">Real-time</p>
              <p className="text-muted-foreground">AI-Powered Matching</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: any;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
      <Icon className={`w-12 h-12 mb-4 ${color}`} />
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
