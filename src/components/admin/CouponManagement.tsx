import { useState } from 'react';
import { useCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon } from '@/hooks/useCoupons';
import { Coupon } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Copy } from 'lucide-react';

interface CouponFormData {
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order_amount: number;
  usage_limit?: number;
  is_active: boolean;
  test_mode: boolean;
  expires_at?: string;
}

const CouponForm = ({ 
  coupon, 
  onSubmit, 
  onCancel, 
  isLoading 
}: { 
  coupon?: Coupon; 
  onSubmit: (data: CouponFormData) => void; 
  onCancel: () => void; 
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState<CouponFormData>({
    code: coupon?.code || '',
    description: coupon?.description || '',
    discount_type: coupon?.discount_type || 'percentage',
    discount_value: coupon?.discount_value || 0,
    minimum_order_amount: coupon?.minimum_order_amount || 0,
    usage_limit: coupon?.usage_limit || undefined,
    is_active: coupon?.is_active !== undefined ? coupon.is_active : true,
    test_mode: coupon?.test_mode !== undefined ? coupon.test_mode : false,
    expires_at: coupon?.expires_at ? new Date(coupon.expires_at).toISOString().slice(0, 16) : '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="code">Coupon Code</Label>
          <Input
            id="code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="SAVE20"
            required
          />
        </div>
        <div>
          <Label htmlFor="discount_type">Discount Type</Label>
          <Select
            value={formData.discount_type}
            onValueChange={(value: 'percentage' | 'fixed') => 
              setFormData({ ...formData, discount_type: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage (%)</SelectItem>
              <SelectItem value="fixed">Fixed Amount (৳)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="discount_value">
            Discount Value {formData.discount_type === 'percentage' ? '(%)' : '(৳)'}
          </Label>
          <Input
            id="discount_value"
            type="number"
            value={formData.discount_value}
            onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="minimum_order_amount">Minimum Order (৳)</Label>
          <Input
            id="minimum_order_amount"
            type="number"
            value={formData.minimum_order_amount}
            onChange={(e) => setFormData({ ...formData, minimum_order_amount: Number(e.target.value) })}
          />
        </div>
        <div>
          <Label htmlFor="usage_limit">Usage Limit (optional)</Label>
          <Input
            id="usage_limit"
            type="number"
            value={formData.usage_limit || ''}
            onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value ? Number(e.target.value) : undefined })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="expires_at">Expiry Date (optional)</Label>
        <Input
          id="expires_at"
          type="datetime-local"
          value={formData.expires_at}
          onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description of the coupon"
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="is_active"
            checked={formData.is_active}
            onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
          />
          <Label htmlFor="is_active">Active</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="test_mode"
            checked={formData.test_mode}
            onCheckedChange={(checked) => setFormData({ ...formData, test_mode: checked })}
          />
          <Label htmlFor="test_mode" className="text-orange-600 font-medium">
            Test Mode (৳1 Payment)
          </Label>
        </div>
      </div>
      
      {formData.test_mode && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-orange-800">
            <span className="text-lg">⚠️</span>
            <span className="font-medium">Test Mode Enabled</span>
          </div>
          <p className="text-sm text-orange-700 mt-1">
            When this coupon is applied, the total payment will be reduced to only ৳1 for testing purposes. 
            This overrides all other discount calculations.
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : coupon ? 'Update Coupon' : 'Create Coupon'}
        </Button>
      </div>
    </form>
  );
};

const CouponManagement = () => {
  const { data: coupons, isLoading } = useCoupons();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const handleCreateCoupon = async (data: CouponFormData) => {
    try {
      const couponData = {
        ...data,
        expires_at: data.expires_at ? new Date(data.expires_at).toISOString() : undefined,
      };
      await createCoupon.mutateAsync(couponData);
      setIsCreateDialogOpen(false);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleUpdateCoupon = async (data: CouponFormData) => {
    if (!editingCoupon) return;
    
    try {
      const couponData = {
        ...data,
        expires_at: data.expires_at ? new Date(data.expires_at).toISOString() : undefined,
      };
      await updateCoupon.mutateAsync({ id: editingCoupon.id, updates: couponData });
      setEditingCoupon(null);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    if (confirm('Are you sure you want to delete this coupon?')) {
      try {
        await deleteCoupon.mutateAsync(id);
      } catch (error) {
        // Error is handled by the hook
      }
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    // Could add a toast here
  };

  const getStatusBadge = (coupon: Coupon) => {
    if (!coupon.is_active) {
      return <Badge variant="destructive">Inactive</Badge>;
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return <Badge variant="destructive">Expired</Badge>;
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return <Badge variant="destructive">Limit Reached</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  if (isLoading) {
    return <div>Loading coupons...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Coupon Management</CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add New Coupon
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Coupon</DialogTitle>
              </DialogHeader>
              <CouponForm
                onSubmit={handleCreateCoupon}
                onCancel={() => setIsCreateDialogOpen(false)}
                isLoading={createCoupon.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Min Order</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Test Mode</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons?.map((coupon) => (
              <TableRow key={coupon.id}>
                <TableCell className="font-mono">
                  <div className="flex items-center gap-2">
                    {coupon.code}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(coupon.code)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell>
                  {coupon.discount_type === 'percentage' ? 'Percentage' : 'Fixed'}
                </TableCell>
                <TableCell>
                  {coupon.discount_type === 'percentage' 
                    ? `${coupon.discount_value}%` 
                    : `৳${coupon.discount_value}`
                  }
                </TableCell>
                <TableCell>৳{coupon.minimum_order_amount}</TableCell>
                <TableCell>
                  {coupon.used_count}
                  {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ' / ∞'}
                </TableCell>
                <TableCell>{getStatusBadge(coupon)}</TableCell>
                <TableCell>
                  {coupon.test_mode ? (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-300">
                      ⚠️ Test Mode
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-gray-500">
                      Normal
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {coupon.expires_at 
                    ? new Date(coupon.expires_at).toLocaleDateString()
                    : 'Never'
                  }
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Dialog open={editingCoupon?.id === coupon.id} onOpenChange={(open) => setEditingCoupon(open ? coupon : null)}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Coupon</DialogTitle>
                        </DialogHeader>
                        <CouponForm
                          coupon={coupon}
                          onSubmit={handleUpdateCoupon}
                          onCancel={() => setEditingCoupon(null)}
                          isLoading={updateCoupon.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteCoupon(coupon.id)}
                      disabled={deleteCoupon.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CouponManagement; 