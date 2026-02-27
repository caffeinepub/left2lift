import React from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, ChevronDown, Heart } from 'lucide-react';

interface PageLayoutProps {
  children: React.ReactNode;
}

function getRoleBadgeColor(role: string) {
  switch (role) {
    case 'hotel': return 'bg-blue-500/10 text-blue-600 border-blue-200';
    case 'ngo': return 'bg-green-500/10 text-green-600 border-green-200';
    case 'admin': return 'bg-purple-500/10 text-purple-600 border-purple-200';
    default: return '';
  }
}

export default function PageLayout({ children }: PageLayoutProps) {
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="/assets/generated/logo.dim_256x256.png"
              alt="Left2Lift"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="font-bold text-lg text-foreground">Left2Lift</span>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {isAuthenticated && userProfile && (
              <>
                {userProfile.role === 'hotel' && (
                  <Link to="/hotel">
                    <Button variant="ghost" size="sm">Hotel Dashboard</Button>
                  </Link>
                )}
                {userProfile.role === 'ngo' && (
                  <Link to="/ngo">
                    <Button variant="ghost" size="sm">NGO Dashboard</Button>
                  </Link>
                )}
                {userProfile.role === 'admin' && (
                  <Link to="/admin">
                    <Button variant="ghost" size="sm">Admin Panel</Button>
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {isAuthenticated && userProfile ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {getInitials(userProfile.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:block text-sm font-medium">{userProfile.name}</span>
                    {userProfile.role && (
                      <Badge className={`hidden sm:flex text-xs ${getRoleBadgeColor(userProfile.role)}`}>
                        {userProfile.role}
                      </Badge>
                    )}
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{userProfile.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{userProfile.role}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive gap-2">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="w-24 flex justify-center">
                {/* Login button rendered by LandingPage */}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-6">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/logo.dim_256x256.png"
              alt="Left2Lift"
              className="h-5 w-5 rounded object-cover"
            />
            <span>© {new Date().getFullYear()} Left2Lift. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-1">
            Built with <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500 mx-0.5" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
