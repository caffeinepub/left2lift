import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Loader2 } from 'lucide-react';

export default function UserManagementTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          <p className="text-muted-foreground">User management features coming soon</p>
          <p className="text-sm text-muted-foreground mt-2">
            This feature requires additional backend methods for user listing and management
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
