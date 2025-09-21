import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, MessageSquare, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { useBookRequests, useUpdateBookRequest, useDeleteBookRequest, BookRequest } from '@/hooks/useBookRequests';
import { toast } from '@/hooks/use-toast';

const BookRequestManagement = () => {
  const { data: requests, isLoading } = useBookRequests();
  const updateRequest = useUpdateBookRequest();
  const deleteRequest = useDeleteBookRequest();

  const [selectedRequest, setSelectedRequest] = useState<BookRequest | null>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: 'pending' as BookRequest['status'],
    admin_notes: ''
  });

  const handleUpdateRequest = async () => {
    if (!selectedRequest) return;

    try {
      await updateRequest.mutateAsync({
        id: selectedRequest.id,
        updates: updateData
      });
      setIsUpdateDialogOpen(false);
      setSelectedRequest(null);
      setUpdateData({ status: 'pending', admin_notes: '' });
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleDeleteRequest = async (id: number) => {
    if (confirm('Are you sure you want to delete this book request?')) {
      try {
        await deleteRequest.mutateAsync(id);
      } catch (error) {
        // Error is handled by the hook
      }
    }
  };

  const openUpdateDialog = (request: BookRequest) => {
    setSelectedRequest(request);
    setUpdateData({
      status: request.status,
      admin_notes: request.admin_notes || ''
    });
    setIsUpdateDialogOpen(true);
  };

  const getStatusBadge = (status: BookRequest['status']) => {
    const statusConfig = {
      pending: { variant: 'secondary' as const, icon: Clock, text: 'Pending' },
      reviewed: { variant: 'default' as const, icon: Eye, text: 'Reviewed' },
      approved: { variant: 'default' as const, icon: CheckCircle, text: 'Approved' },
      rejected: { variant: 'destructive' as const, icon: XCircle, text: 'Rejected' },
      fulfilled: { variant: 'default' as const, icon: CheckCircle, text: 'Fulfilled' }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return <div>Loading book requests...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Book Requests</CardTitle>
      </CardHeader>
      <CardContent>
        {requests?.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No book requests found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Book Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests?.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.customer_name}</div>
                      <div className="text-sm text-muted-foreground">{request.customer_phone}</div>
                      {request.customer_email && (
                        <div className="text-sm text-muted-foreground">{request.customer_email}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{request.book_title}</div>
                      {request.book_author && (
                        <div className="text-sm text-muted-foreground">by {request.book_author}</div>
                      )}
                      {request.additional_notes && (
                        <div className="text-sm text-muted-foreground mt-1">
                          <MessageSquare className="w-3 h-3 inline mr-1" />
                          {request.additional_notes.length > 50 
                            ? `${request.additional_notes.substring(0, 50)}...` 
                            : request.additional_notes
                          }
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(request.status)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatDate(request.created_at)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openUpdateDialog(request)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteRequest(request.id)}
                        disabled={deleteRequest.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Update Dialog */}
        <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Update Book Request</DialogTitle>
            </DialogHeader>
            
            {selectedRequest && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Customer</Label>
                    <div className="text-sm">{selectedRequest.customer_name}</div>
                    <div className="text-sm text-muted-foreground">{selectedRequest.customer_phone}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Book</Label>
                    <div className="text-sm">{selectedRequest.book_title}</div>
                    {selectedRequest.book_author && (
                      <div className="text-sm text-muted-foreground">by {selectedRequest.book_author}</div>
                    )}
                  </div>
                </div>

                {selectedRequest.additional_notes && (
                  <div>
                    <Label className="text-sm font-medium">Customer Notes</Label>
                    <div className="text-sm bg-muted p-2 rounded">{selectedRequest.additional_notes}</div>
                  </div>
                )}

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={updateData.status}
                    onValueChange={(value: BookRequest['status']) => 
                      setUpdateData(prev => ({ ...prev, status: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="fulfilled">Fulfilled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="admin-notes">Admin Notes</Label>
                  <Textarea
                    id="admin-notes"
                    placeholder="Add notes about this request..."
                    value={updateData.admin_notes}
                    onChange={(e) => setUpdateData(prev => ({ ...prev, admin_notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setIsUpdateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleUpdateRequest}
                    disabled={updateRequest.isPending}
                  >
                    {updateRequest.isPending ? 'Updating...' : 'Update Request'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default BookRequestManagement;
