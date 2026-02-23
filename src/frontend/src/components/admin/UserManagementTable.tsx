import { useGetAllUsers, useDeactivateUser } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Loader2, UserX } from 'lucide-react';
import { toast } from 'sonner';

export default function UserManagementTable() {
  const { data: users = [], isLoading } = useGetAllUsers();
  const deactivateUser = useDeactivateUser();

  const handleDeactivate = async (userId: any) => {
    if (!confirm('Are you sure you want to deactivate this user?')) return;

    try {
      await deactivateUser.mutateAsync(userId);
      toast.success('User deactivated successfully');
    } catch (error) {
      toast.error('Failed to deactivate user');
      console.error(error);
    }
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      hotel: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      ngo: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      volunteer: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    };
    return <Badge className={colors[role] || ''}>{role}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : users.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No users found</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Principal ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map(([principal, profile]) => (
                <TableRow key={principal.toString()}>
                  <TableCell className="font-mono text-xs">{principal.toString().slice(0, 20)}...</TableCell>
                  <TableCell>{profile.name}</TableCell>
                  <TableCell>{getRoleBadge(profile.role)}</TableCell>
                  <TableCell>{profile.contact}</TableCell>
                  <TableCell>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeactivate(principal)}
                      disabled={deactivateUser.isPending}
                    >
                      <UserX className="w-4 h-4 mr-1" />
                      Deactivate
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
