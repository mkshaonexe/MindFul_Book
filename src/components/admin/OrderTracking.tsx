import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db, OrderTracking } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, CheckCircle, Clock, AlertCircle, MapPin } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface OrderTrackingProps {
  orderId: number;
  currentStatus: string;
}

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmed', icon: CheckCircle, color: 'bg-blue-100 text-blue-800' },
  processing: { label: 'Processing', icon: Package, color: 'bg-blue-100 text-blue-800' },
  purchased: { label: 'Book Purchased', icon: Package, color: 'bg-purple-100 text-purple-800' },
  shipped: { label: 'Shipped', icon: Truck, color: 'bg-purple-100 text-purple-800' },
  out_for_delivery: { label: 'Out for Delivery', icon: Truck, color: 'bg-orange-100 text-orange-800' },
  delivered: { label: 'Delivered', icon: CheckCircle, color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', icon: AlertCircle, color: 'bg-red-100 text-red-800' },
};

const statusOrder = ['pending', 'confirmed', 'processing', 'purchased', 'shipped', 'out_for_delivery', 'delivered'];

const OrderTrackingComponent = ({ orderId, currentStatus }: OrderTrackingProps) => {
  const queryClient = useQueryClient();
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState('');

  const { data: trackingHistory, isLoading } = useQuery({
    queryKey: ['order-tracking', orderId],
    queryFn: () => db.getOrderTracking(orderId),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status, message, location }: { status: string; message?: string; location?: string }) =>
      db.updateOrderStatus(orderId, status, message, location),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-tracking', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setIsUpdateDialogOpen(false);
      setNewStatus('');
      setMessage('');
      setLocation('');
      toast({
        title: 'Status Updated!',
        description: 'Order status has been updated successfully.',
      });
    },
    onError: (error) => {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update status. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleUpdateStatus = () => {
    if (!newStatus) {
      toast({ title: 'Please select a status', variant: 'destructive' });
      return;
    }
    updateStatusMutation.mutate({ status: newStatus, message, location });
  };

  const getNextStatus = () => {
    const currentIndex = statusOrder.indexOf(currentStatus);
    if (currentIndex < statusOrder.length - 1) {
      return statusOrder[currentIndex + 1];
    }
    return null;
  };

  const quickUpdate = (status: string, defaultMessage: string) => {
    updateStatusMutation.mutate({ 
      status, 
      message: defaultMessage,
      location: location || undefined 
    });
  };

  if (isLoading) {
    return <div>Loading tracking information...</div>;
  }

  const nextStatus = getNextStatus();

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Order Tracking - #{orderId}</CardTitle>
          <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">Update Status</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Order Status</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="status">New Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="message">Message (optional)</Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Additional information about this update"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location (optional)</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Dhaka Distribution Center"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateStatus} disabled={updateStatusMutation.isPending}>
                    {updateStatusMutation.isPending ? 'Updating...' : 'Update Status'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Quick Action Buttons */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-2">Quick Actions:</h4>
          <div className="flex flex-wrap gap-2">
            {nextStatus && (
              <Button
                size="sm"
                onClick={() => quickUpdate(nextStatus, `Order moved to ${statusConfig[nextStatus as keyof typeof statusConfig].label}`)}
                disabled={updateStatusMutation.isPending}
              >
                Mark as {statusConfig[nextStatus as keyof typeof statusConfig].label}
              </Button>
            )}
            {currentStatus === 'confirmed' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => quickUpdate('purchased', 'Book purchased from wholesale, preparing for shipment')}
                disabled={updateStatusMutation.isPending}
              >
                Mark as Purchased
              </Button>
            )}
            {currentStatus === 'shipped' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => quickUpdate('out_for_delivery', 'Package is out for delivery')}
                disabled={updateStatusMutation.isPending}
              >
                Out for Delivery
              </Button>
            )}
          </div>
        </div>

        {/* Current Status */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <Badge className={statusConfig[currentStatus as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800'}>
              {statusConfig[currentStatus as keyof typeof statusConfig]?.label || currentStatus}
            </Badge>
            <span className="text-sm text-gray-600">Current Status</span>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">Tracking History:</h4>
          {trackingHistory && trackingHistory.length > 0 ? (
            <div className="space-y-3">
              {trackingHistory.map((track: OrderTracking, index) => {
                const config = statusConfig[track.status as keyof typeof statusConfig];
                const Icon = config?.icon || Clock;
                
                return (
                  <div key={track.id} className="flex gap-3 pb-3 border-b last:border-b-0">
                    <div className={`p-2 rounded-full ${config?.color || 'bg-gray-100'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{config?.label || track.status}</span>
                        <span className="text-sm text-gray-500">
                          {new Date(track.created_at).toLocaleDateString()} at{' '}
                          {new Date(track.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      {track.message && (
                        <p className="text-sm text-gray-600 mt-1">{track.message}</p>
                      )}
                      {track.location && (
                        <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                          <MapPin className="w-3 h-3" />
                          {track.location}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No tracking history available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderTrackingComponent; 