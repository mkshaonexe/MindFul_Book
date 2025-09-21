import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { useCreateOrder } from "@/hooks/useOrders";
import { useApplyCoupon } from "@/hooks/useCoupons";

interface LeadCaptureDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  selectedBook?: {
    id: number;
    title: string;
    price: number;
    discount_percentage?: number;
  };
}

const DELIVERY_FEE = 45;

const LeadCaptureDialog = ({ open, onOpenChange, selectedBook }: LeadCaptureDialogProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [orderSubtotal, setOrderSubtotal] = useState(0);
  const createOrder = useCreateOrder();
  const applyCoupon = useApplyCoupon();

  // Calculate base subtotal when component loads or selected book changes
  useEffect(() => {
    const basePrice = selectedBook ? selectedBook.price : 450;
    setOrderSubtotal(basePrice);
  }, [selectedBook]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast({ title: "Please enter a coupon code" });
      return;
    }

    try {
      const result = await applyCoupon.mutateAsync({ code: couponCode, orderTotal: orderSubtotal });
      if (result.valid) {
        setAppliedCoupon(result);
        toast({ title: "Coupon Applied!", description: result.message });
      } else {
        toast({ title: "Invalid Coupon", description: result.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to apply coupon", variant: "destructive" });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    toast({ title: "Coupon Removed" });
  };

  // Computes discount based on rule: either coupon OR product discount (not both)
  const computeDiscount = () => {
    if (appliedCoupon) {
      return appliedCoupon.discount_amount || 0;
    }
    const pct = selectedBook?.discount_percentage || 0;
    if (pct > 0) {
      return Math.round((orderSubtotal * pct) / 100);
    }
    return 0;
  };

  const calculateFinalTotal = () => {
    const discount = computeDiscount();
    const subtotalAfterDiscount = Math.max(0, orderSubtotal - discount);
    
    // If test mode is enabled, total should always be 1 taka
    if (appliedCoupon && appliedCoupon.test_mode) {
      return { discount, subtotalAfterDiscount, total: 1 };
    }
    
    const total = subtotalAfterDiscount + DELIVERY_FEE;
    return { discount, subtotalAfterDiscount, total };
  };

  const handleProceed = async () => {
    if (!name || !phone) {
      toast({ title: "Please fill required fields", description: "Name and phone are required" });
      return;
    }

    const { discount, total } = calculateFinalTotal();

    // Enhanced order data with shipping and discount rule
    const orderData = {
      customerInfo: {
        name,
        phone,
        email: email || undefined,
      },
      items: selectedBook ? [{
        bookId: selectedBook.id,
        quantity: 1,
        unitPrice: selectedBook.price,
      }] : [{
        bookId: 1,
        quantity: 1,
        unitPrice: 450,
      }],
      totalAmount: total,
      originalAmount: orderSubtotal,
      discountAmount: discount,
      couponId: appliedCoupon ? appliedCoupon.coupon_id : undefined,
      couponCode: appliedCoupon ? couponCode : undefined,
      paymentMethod: 'bKash',
      shippingAddress: address || undefined,
    } as any;

    try {
      await createOrder.mutateAsync(orderData);
      onOpenChange(false);
      // Reset form
      setName("");
      setPhone("");
      setEmail("");
      setAddress("");
      setCouponCode("");
      setAppliedCoupon(null);
    } catch (error) {
      // Error is handled by the hook
      console.error('Order creation failed:', error);
    }
  };

  const { discount, subtotalAfterDiscount, total } = calculateFinalTotal();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <span className="sr-only">Open checkout form</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-w-[90vw] p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Quick Checkout</DialogTitle>
          <DialogDescription>Fill in your details to proceed to bKash payment.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email (optional)</Label>
            <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Shipping Address (optional)</Label>
            <Input id="address" placeholder="Your delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
        </div>

        {/* Coupon Section */}
        <div className="border-t pt-4">
          <div className="grid gap-2">
            <Label htmlFor="coupon">Coupon Code (optional)</Label>
            <div className="flex gap-2">
              <Input 
                id="coupon" 
                placeholder="Enter coupon code" 
                value={couponCode} 
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                disabled={!!appliedCoupon}
              />
              {appliedCoupon ? (
                <Button 
                  type="button" 
                  className="bg-green-500 hover:bg-green-600 text-white border-green-500 hover:border-green-600 transition-all duration-300 transform hover:scale-105 animate-pulse"
                  onClick={handleRemoveCoupon}
                >
                  ✓ Applied
                </Button>
              ) : (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleApplyCoupon}
                  disabled={applyCoupon.isPending || !couponCode.trim()}
                  className="transition-all duration-300 transform hover:scale-105 hover:bg-green-50 hover:border-green-300 hover:text-green-700"
                >
                  {applyCoupon.isPending ? 'Checking...' : 'Apply'}
                </Button>
              )}
            </div>
            {appliedCoupon && (
              <div className="text-sm text-green-600">
                ✓ Coupon applied: Save ৳{appliedCoupon.discount_amount}
              </div>
            )}
            {!appliedCoupon && (selectedBook?.discount_percentage || 0) > 0 && (
              <div className="text-sm text-green-600">
                ✓ Product discount: {selectedBook?.discount_percentage}%
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="border-t pt-4">
          <div className="bg-muted/60 dark:bg-muted/60 p-4 rounded-lg">
            <h4 className="font-medium mb-2 text-foreground">Order Summary</h4>
            <div className="space-y-1 text-sm text-foreground">
              <div className="flex justify-between">
                <span className="text-foreground">Subtotal:</span>
                <span className="font-semibold text-foreground">৳{orderSubtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount {appliedCoupon ? `(Coupon ${couponCode})` : `(Product)`}:</span>
                  <span className="font-semibold">-৳{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-foreground">Delivery:</span>
                <span className="font-semibold text-foreground">৳{DELIVERY_FEE}</span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-2">
                <span className="text-foreground">Total:</span>
                <span className="text-foreground">৳{total}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-2">
          <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
            <Button
              size="sm"
              className="h-8 text-[11px] sm:h-9 sm:text-xs"
              variant="default"
              onClick={handleProceed}
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? 'Processing...' : 'Pay Now'}
            </Button>
            <Button
              size="sm"
              className="h-8 text-[11px] sm:h-9 sm:text-xs"
              variant="outline"
              onClick={() => {
                // COD quick path: do not redirect to bKash, create pending order only
                if (!name || !phone) {
                  toast({ title: "Please fill required fields", description: "Name and phone are required" });
                  return;
                }
                const { discount, total } = calculateFinalTotal();
                const orderData = {
                  customerInfo: { name, phone, email: email || undefined },
                  items: selectedBook ? [{ bookId: selectedBook.id, quantity: 1, unitPrice: selectedBook.price }] : [{ bookId: 1, quantity: 1, unitPrice: 450 }],
                  totalAmount: total,
                  paymentMethod: 'cod',
                  shippingAddress: address || undefined,
                } as any;
                createOrder.mutate(orderData as any);
                onOpenChange(false);
              }}
            >
              Cash on Delivery
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LeadCaptureDialog;
