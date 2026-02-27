import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SystemAnalytics from '../components/admin/SystemAnalytics';
import UserManagementTable from '../components/admin/UserManagementTable';
import DeliveryStatusManager from '../components/admin/DeliveryStatusManager';
import { BarChart3, Users, Truck, ShieldCheck } from 'lucide-react';

export default function AdminPanel() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
        </div>
        <p className="text-muted-foreground">
          Manage the platform, monitor analytics, and control delivery statuses.
        </p>
      </div>

      <Tabs defaultValue="analytics">
        <TabsList className="mb-6">
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="delivery" className="gap-2">
            <Truck className="h-4 w-4" />
            Delivery Status
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics">
          <SystemAnalytics />
        </TabsContent>

        <TabsContent value="delivery">
          <DeliveryStatusManager />
        </TabsContent>

        <TabsContent value="users">
          <UserManagementTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
