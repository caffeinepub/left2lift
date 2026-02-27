import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
  useNavigate,
} from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Loader2 } from 'lucide-react';
import PageLayout from './components/shared/PageLayout';
import RoleSelectionModal from './components/RoleSelectionModal';
import HotelSetup from './pages/HotelSetup';
import HotelPanel from './pages/HotelPanel';
import NGOSetup from './pages/NGOSetup';
import NGOPanel from './pages/NGOPanel';
import AdminPanel from './pages/AdminPanel';
import LandingPage from './pages/LandingPage';
import { useEffect } from 'react';
import { AppUserRole } from './backend';

function RootLayout() {
  return (
    <PageLayout>
      <Outlet />
    </PageLayout>
  );
}

function AuthenticatedApp() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  useEffect(() => {
    if (isAuthenticated && userProfile) {
      const currentPath = window.location.hash.replace('#', '');
      if (currentPath === '/' || currentPath === '' || currentPath === '/app') {
        switch (userProfile.role) {
          case AppUserRole.hotel:
            navigate({ to: '/hotel-setup' });
            break;
          case AppUserRole.ngo:
            navigate({ to: '/ngo-setup' });
            break;
          case AppUserRole.admin:
            navigate({ to: '/admin' });
            break;
        }
      }
    }
  }, [isAuthenticated, userProfile, navigate]);

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Outlet />
      {showProfileSetup && <RoleSelectionModal />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/app',
  component: AuthenticatedApp,
});

const hotelSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/hotel-setup',
  component: HotelSetup,
});

const hotelPanelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/hotel',
  component: HotelPanel,
});

const ngoSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ngo-setup',
  component: NGOSetup,
});

const ngoPanelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ngo',
  component: NGOPanel,
});

const adminPanelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminPanel,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute,
  hotelSetupRoute,
  hotelPanelRoute,
  ngoSetupRoute,
  ngoPanelRoute,
  adminPanelRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
