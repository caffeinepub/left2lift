import { useGetAllDonations } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { Variant_safe_unsafe } from '../../backend';

export default function FoodSafetyMonitoring() {
  const { data: donations = [], isLoading } = useGetAllDonations();
  const [filter, setFilter] = useState<string>('all');

  const filteredDonations = donations.filter((d) => {
    if (filter === 'all') return true;
    if (filter === 'safe') return d.spoilagePrediction.safetyStatus === Variant_safe_unsafe.safe;
    if (filter === 'unsafe') return d.spoilagePrediction.safetyStatus === Variant_safe_unsafe.unsafe;
    return true;
  });

  const getSafetyBadge = (status: any) => {
    if (status === Variant_safe_unsafe.safe) {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          Safe
        </Badge>
      );
    }
    return (
      <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 flex items-center gap-1">
        <AlertTriangle className="w-3 h-3" />
        Unsafe
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Food Safety Monitoring</CardTitle>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Donations</SelectItem>
              <SelectItem value="safe">Safe Only</SelectItem>
              <SelectItem value="unsafe">Unsafe Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredDonations.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No donations found</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Donation ID</TableHead>
                <TableHead>Food Type</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Safety Status</TableHead>
                <TableHead>Safe Hours</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDonations.map((donation) => (
                <TableRow
                  key={donation.donationId}
                  className={
                    donation.spoilagePrediction.safetyStatus === Variant_safe_unsafe.unsafe
                      ? 'bg-red-50 dark:bg-red-950/20'
                      : ''
                  }
                >
                  <TableCell className="font-mono text-xs">{donation.donationId.slice(0, 15)}...</TableCell>
                  <TableCell className="capitalize">{donation.foodType}</TableCell>
                  <TableCell>{donation.quantityKg} kg</TableCell>
                  <TableCell>{getSafetyBadge(donation.spoilagePrediction.safetyStatus)}</TableCell>
                  <TableCell>{Number(donation.spoilagePrediction.remainingSafeHours)}h</TableCell>
                  <TableCell className="capitalize">{donation.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
