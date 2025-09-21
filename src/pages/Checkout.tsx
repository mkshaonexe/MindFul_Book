import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/useCart";
import { useNavigate } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import { db } from "@/lib/supabase";
import { createBkashPayment } from "@/lib/payments";
import { useAnalytics } from "@/hooks/useAnalytics";
import { TRACKING_CONFIG } from "@/config/tracking";

const CheckoutPage = () => {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const analytics = useAnalytics();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState<'bkash' | 'cod'>('bkash');
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [isTestMode, setIsTestMode] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);



  const getDeliveryCharge = (address: string) => {
    if (!address.trim()) return 0;
    const lowerAddress = address.toLowerCase();
    return lowerAddress.includes('dhaka') ? 60 : 120;
  };

  const deliveryCharge = getDeliveryCharge(address);
  const codFee = useMemo(() => method === 'cod' ? Math.round(subtotal * 0.01) : 0, [method, subtotal]);
  const total = useMemo(() => {
    // If test mode is enabled, total should always be 1 taka
    if (isTestMode && couponApplied) {
      return 1;
    }
    
    // Normal calculation
    const baseTotal = subtotal + codFee - couponDiscount;
    return address.trim() ? baseTotal + deliveryCharge : baseTotal;
  }, [subtotal, deliveryCharge, codFee, address, couponDiscount, isTestMode, couponApplied]);

  // Track order success page view
  useEffect(() => {
    if (orderSuccess && orderId) {
      analytics.trackCustom('order_success_page_viewed', {
        order_id: orderId,
        total_amount: total,
        currency: 'BDT',
        payment_method: method,
      });
    }
  }, [orderSuccess, orderId, total, method, analytics]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      const result = await db.applyCoupon(couponCode.trim(), subtotal);
      if (result && result.discount_amount > 0) {
        setCouponDiscount(result.discount_amount);
        setCouponApplied(true);
        setIsTestMode(result.test_mode || false);
        
        // Track coupon application
        analytics.trackCustom(TRACKING_CONFIG.CUSTOM_EVENTS.COUPON_APPLIED, {
          coupon_code: couponCode.trim(),
          discount_amount: result.discount_amount,
          original_amount: subtotal,
          currency: 'BDT',
          test_mode: result.test_mode || false,
        });
      } else {
        alert("Invalid or expired coupon code");
      }
    } catch (error) {
      alert("Invalid or expired coupon code");
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setCouponDiscount(0);
    setCouponApplied(false);
    setIsTestMode(false);
  };

  const handlePlaceOrder = async (paymentMethod: 'bkash' | 'cod') => {
    // Validate required fields
    if (items.length === 0) {
      alert("Your cart is empty. Please add items before placing an order.");
      return;
    }
    
    if (!name.trim()) {
      alert("Please enter your full name.");
      return;
    }
    
    if (!phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }
    
    if (!address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }
    
    setProcessing(true);
    setMethod(paymentMethod);
    
    // Track checkout initiation
    analytics.trackCheckoutStart({
      total: total,
      currency: 'BDT',
      num_items: items.length,
      content_ids: items.map(item => item.id.toString()),
      content_category: 'books',
    });
    
    // Track payment method selection
    analytics.trackCustom(TRACKING_CONFIG.CUSTOM_EVENTS.PAYMENT_METHOD_SELECTED, {
      payment_method: paymentMethod,
      total_amount: total,
      currency: 'BDT',
    });
    
    // Track delivery address entry
    analytics.trackCustom(TRACKING_CONFIG.CUSTOM_EVENTS.DELIVERY_ADDRESS_ENTERED, {
      has_address: !!address.trim(),
      address_length: address.trim().length,
      city: address.toLowerCase().includes('dhaka') ? 'dhaka' : 'other',
    });
    

    
    try {
      // 1) Ensure customer exists or create
      const existing = await db.getCustomerByPhone(phone);
      const customer = existing || (await db.createCustomer({ name, phone, email: email || undefined }));

      // 2) Create order (pending)
      const order = await db.createOrder({
        customer_id: customer.id,
        total_amount: total,
        original_amount: subtotal,
        discount_amount: 0,
        status: "pending",
        payment_status: "pending",
        payment_method: paymentMethod,
        shipping_address: address,
        coupon_id: undefined,
        coupon_code: undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as any);

      // 3) Create order items
      for (const it of items) {
        await db.createOrderItem({
          order_id: order.id,
          book_id: it.id,
          quantity: it.quantity,
          unit_price: it.price,
        });
      }

      if (paymentMethod === 'cod') {
        try {
          await db.addOrderTracking({
            order_id: order.id,
            status: 'pending',
            message: 'Cash on delivery selected. We will confirm shortly.',
            location: undefined,
          });
        } catch (error) {
          // Non-critical error, continue
        }
        
        // Track successful order completion
        analytics.trackOrderComplete({
          orderId: order.id.toString(),
          total: total,
          currency: 'BDT',
          num_items: items.length,
          content_ids: items.map(item => item.id.toString()),
          content_category: 'books',
          payment_method: paymentMethod,
          shipping_address: address,
        });
        
        // Set success state first, then clear cart
        setOrderId(order.id);
        setOrderSuccess(true);
        setProcessing(false);
        
        // Clear cart after setting success state
        setTimeout(() => {
          clear();
        }, 100);
        return;
      } else {
        // 4) Initiate bKash payment and redirect
        const callbackUrl = `${window.location.origin}/payment/callback`;
        const payment = await createBkashPayment({
          orderId: order.id,
          amount: total,
          customerPhone: phone,
          callbackUrl,
        });

        if (payment?.bkashURL) {
          window.location.href = payment.bkashURL;
          return;
        }

        // If no URL returned
        throw new Error("Could not initiate bKash payment");
      }
    } catch (e) {
      console.error(e);
      alert("Payment initialization failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <Header onRequestBook={() => navigate("/#request")} />
      <main className="container mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-6">Checkout</h1>
        

        
        {orderSuccess ? (
          <div className="text-center py-20">
            <div className="p-6 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg max-w-md mx-auto">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-green-800 dark:text-green-200 mb-2">Order Placed Successfully! 🎉</h2>
              <p className="text-green-700 dark:text-green-300 mb-4">Your order has been received and is being processed.</p>
              <div className="text-sm text-green-600 dark:text-green-400 space-y-2 mb-6">
                <p><strong>Order ID:</strong> {orderId}</p>
                <p><strong>Status:</strong> Pending</p>
                
                <div className="mt-4 p-3 bg-green-100 dark:bg-green-900/30 rounded border border-green-200 dark:border-green-700">
                  <p className="font-medium text-green-800 dark:text-green-200 mb-2">Order Details:</p>
                  <div className="space-y-1 text-xs">
                    <p><strong>Name:</strong> {name}</p>
                    <p><strong>Phone:</strong> {phone}</p>
                    <p><strong>Email:</strong> {email}</p>
                    <p><strong>Address:</strong> {address}</p>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900/30 rounded border border-blue-200 dark:border-blue-700">
                  <p className="font-medium text-blue-800 dark:text-blue-200 mb-2">What happens next?</p>
                  <div className="space-y-1 text-xs text-blue-700 dark:text-blue-300">
                    <p>• We will confirm your order shortly via email and WhatsApp</p>
                    <p>• You'll receive updates on your phone: {phone}</p>
                    <p>• Track your order anytime using the button below</p>
                  </div>
                </div>
                
                <p><strong>Track your order:</strong> <a href={`/track?orderId=${orderId}`} className="underline hover:no-underline">Click here to track</a></p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => navigate("/")} className="flex-1">Continue Shopping</Button>
                <Button onClick={() => navigate(`/track?orderId=${orderId}`)} variant="outline" className="flex-1">Track Order</Button>
              </div>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-6">Your cart is empty.</p>
            <Button onClick={() => navigate("/")}>Continue shopping</Button>
          </div>
        ) : (
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-2 space-y-3">
               <div className="p-3 rounded-md border bg-card space-y-3">
                 <div>
                   <label className="text-xs font-medium">Full name</label>
                   <Input 
                     value={name} 
                     onChange={(e) => {
                       setName(e.target.value);
                       // Track user identification when name is entered
                       if (e.target.value.trim() && phone.trim()) {
                         analytics.identifyUserData(phone, {
                           name: e.target.value.trim(),
                           phone: phone.trim(),
                           email: email.trim() || undefined,
                         });
                       }
                     }} 
                     placeholder="Your name" 
                     className="h-8 text-sm"
                   />
                 </div>
                 <div>
                   <label className="text-xs font-medium">Email address</label>
                   <Input 
                     type="email"
                     value={email} 
                     onChange={(e) => {
                       setEmail(e.target.value);
                       // Track user identification when email is entered
                       if (e.target.value.trim() && name.trim() && phone.trim()) {
                         analytics.identifyUserData(phone, {
                           name: name.trim(),
                           phone: phone.trim(),
                           email: e.target.value.trim(),
                         });
                       }
                     }} 
                     placeholder="your.email@example.com" 
                     className="h-8 text-sm"
                   />
                 </div>
                 <div>
                   <label className="text-xs font-medium">Phone number</label>
                   <Input 
                     value={phone} 
                     onChange={(e) => {
                       setPhone(e.target.value);
                       // Track user identification when phone is entered
                       if (e.target.value.trim() && name.trim()) {
                         analytics.identifyUserData(e.target.value.trim(), {
                           name: name.trim(),
                           phone: e.target.value.trim(),
                           email: email.trim() || undefined,
                         });
                       }
                     }} 
                     placeholder="01XXXXXXXXX" 
                     className="h-8 text-sm"
                   />
                 </div>
                 <div>
                   <label className="text-xs font-medium">Delivery address</label>
                   <Input 
                     value={address} 
                     onChange={(e) => {
                       setAddress(e.target.value);
                       // Track address entry for delivery insights
                       if (e.target.value.trim()) {
                         analytics.trackCustom(TRACKING_CONFIG.CUSTOM_EVENTS.DELIVERY_ADDRESS_ENTERED, {
                           has_address: true,
                           address_length: e.target.value.trim().length,
                           city: e.target.value.toLowerCase().includes('dhaka') ? 'dhaka' : 'other',
                           delivery_charge: getDeliveryCharge(e.target.value),
                         });
                       }
                     }} 
                     placeholder="Street, city" 
                     className="h-8 text-sm"
                   />
                 </div>
               </div>
             </div>
             <aside className="space-y-3">
               <div className="p-3 rounded-md border bg-card">
                 <div className="flex justify-between text-sm">
                   <span>Subtotal</span>
                   <span className="font-semibold">৳ {subtotal}</span>
                 </div>
                 
                 {/* Coupon Section */}
                 <div className="mt-2 space-y-2">
                   {!couponApplied ? (
                     <div className="flex gap-2">
                       <Input
                         placeholder="Coupon code"
                         value={couponCode}
                         onChange={(e) => setCouponCode(e.target.value)}
                         className="flex-1 text-xs h-7"
                       />
                       <Button 
                         size="sm" 
                         variant="outline"
                         onClick={handleApplyCoupon}
                         disabled={!couponCode.trim()}
                         className="h-7 px-2 text-xs"
                       >
                         Apply
                       </Button>
                     </div>
                                     ) : (
                    <div className={`flex items-center justify-between p-1.5 rounded border ${
                      isTestMode 
                        ? 'bg-orange-50 dark:bg-orange-950/20 border-orange-200' 
                        : 'bg-green-50 dark:bg-green-950/20 border-green-200'
                    }`}>
                      <span className={`text-xs ${
                        isTestMode 
                          ? 'text-orange-700 dark:text-orange-300' 
                          : 'text-green-700 dark:text-green-300'
                      }`}>
                        {isTestMode && (
                          <span className="font-medium">⚠️ TEST MODE: </span>
                        )}
                        Coupon applied: {couponCode}
                      </span>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={handleRemoveCoupon}
                        className="h-5 px-1.5 text-xs"
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                 </div>

                 {/* Book Items List */}
                 <div className="mt-2 space-y-1">
                   <div className="text-xs font-medium text-muted-foreground">Order items:</div>
                   {items.map((item) => (
                     <div key={item.id} className="flex justify-between text-xs">
                       <span className="truncate flex-1 mr-2">{item.title} × {item.quantity}</span>
                       <span className="font-medium">৳ {item.price * item.quantity}</span>
                     </div>
                   ))}
                 </div>

                                 {couponApplied && (
                  <div className={`flex justify-between mt-1 text-xs ${
                    isTestMode 
                      ? 'text-orange-600 dark:text-orange-400' 
                      : 'text-green-600 dark:text-green-400'
                  }`}>
                    <span>
                      {isTestMode ? 'Test discount (All charges waived)' : 'Coupon discount'}
                    </span>
                    <span>-৳ {couponDiscount}</span>
                  </div>
                )}

                 {address.trim() && (
                   <div className="flex justify-between mt-1 text-xs">
                     <span>Delivery charge</span>
                     <span>৳ {deliveryCharge}</span>
                   </div>
                 )}
                 {method === 'cod' && (
                   <div className="flex justify-between mt-1 text-xs">
                     <span>COD fee (1%)</span>
                     <span>৳ {codFee}</span>
                   </div>
                 )}
                 
                 {isTestMode && couponApplied && (
                   <div className="mt-2 p-2 bg-orange-100 border border-orange-300 rounded text-xs text-orange-800">
                     <div className="flex items-center gap-1">
                       <span>⚠️</span>
                       <span className="font-medium">TEST MODE ACTIVE</span>
                     </div>
                     <p className="mt-1">All charges waived for testing. Total set to ৳1</p>
                   </div>
                 )}
                 
                 <div className="flex justify-between mt-2 border-t pt-2 text-sm">
                   <span>Total</span>
                   <span className="font-semibold">৳ {address.trim() ? total : subtotal}</span>
                 </div>
                 <p className="text-xs text-muted-foreground mt-2">Pay on delivery or simulate payment.</p>
                 <div className="grid grid-cols-2 gap-2 mt-3">
                   <Button 
                     className="w-full h-8 text-xs" 
                     size="sm" 
                     disabled={processing} 
                     onClick={() => handlePlaceOrder('bkash')}
                   >
                     {processing && method === 'bkash' ? "Processing..." : "Pay Now"}
                   </Button>
                   <Button 
                     className="w-full h-8 text-xs" 
                     size="sm" 
                     variant="secondary" 
                     disabled={processing} 
                     onClick={() => handlePlaceOrder('cod')}
                   >
                     {processing && method === 'cod' ? "Processing..." : "Cash on Delivery"}
                   </Button>
                 </div>
               </div>
             </aside>
           </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default CheckoutPage;


