import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db, supabase, Order, OrderTracking as OrderTrackingType } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, CheckCircle, Clock, AlertCircle, MapPin } from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-800', icon: Package },
  purchased: { label: 'Book Purchased', color: 'bg-purple-100 text-purple-800', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: Truck },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: AlertCircle },
};

const statusOrder = ['pending', 'confirmed', 'processing', 'purchased', 'shipped', 'out_for_delivery', 'delivered'];

const useOrder = (orderId?: number) =>
  useQuery<Order | null>({
    queryKey: ['public-order', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          total_amount,
          original_amount,
          discount_amount,
          status,
          payment_status,
          payment_method,
          created_at,
          updated_at
        `)
        .eq('id', orderId)
        .single();
      if (error) throw error;
      return data as Order;
    },
    enabled: !!orderId,
  });

const useOrderTracking = (orderId?: number) =>
  useQuery<OrderTrackingType[]>({
    queryKey: ['public-order-tracking', orderId],
    queryFn: () => db.getOrderTracking(orderId as number),
    enabled: !!orderId,
  });

const Track = () => {
  // Force dark mode only while this page is mounted
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.add('dark');
    return () => {
      // Restore previous state exactly as it was
      if (!hadDark) root.classList.remove('dark');
    };
  }, []);

  const [params] = useSearchParams();
  const [inputId, setInputId] = useState('');
  const [orderId, setOrderId] = useState<number | undefined>(undefined);

  useEffect(() => {
    const oid = params.get('orderId');
    if (oid) {
      const parsed = Number(oid);
      if (!Number.isNaN(parsed) && parsed > 0) {
        setOrderId(parsed);
        setInputId(String(parsed));
      }
    }
  }, [params]);

  const { data: order, isFetching: orderLoading, error: orderError } = useOrder(orderId);
  const { data: tracking, isFetching: trackingLoading, error: trackingError } = useOrderTracking(orderId);

  const latestLocation = useMemo(() => {
    if (!tracking || tracking.length === 0) return undefined;
    const withLocation = tracking.filter(t => t.location);
    return withLocation.length ? withLocation[withLocation.length - 1].location : undefined;
  }, [tracking]);

  const currentStatus = order?.status ?? 'pending';
  const currentIndex = statusOrder.indexOf(currentStatus);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(inputId.trim());
    if (!Number.isNaN(parsed) && parsed > 0) {
      setOrderId(parsed);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl p-4">
      <Card>
        <CardHeader>
          <CardTitle>Track Your Order</CardTitle>
        </CardHeader>
                 <CardContent className="space-y-6">
           <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
             <Input
               placeholder="Enter your Order ID (e.g., 123)"
               value={inputId}
               onChange={(e) => setInputId(e.target.value)}
               inputMode="numeric"
               className="flex-1"
             />
             <Button type="submit" className="sm:w-auto">Track</Button>
           </form>

          {orderError && <div className="text-sm text-red-600">{(orderError as any).message}</div>}
          {trackingError && <div className="text-sm text-red-600">{(trackingError as any).message}</div>}

          {(orderLoading || trackingLoading) && orderId && (
            <div>Loading your order...</div>
          )}

          {order && (
            <div className="space-y-4">
                             {/* Success Message for New Orders - Mobile Optimized */}
               {params.get('orderId') && order.status === 'pending' && (
                 <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
                   <div className="flex items-start gap-2 sm:gap-3">
                     <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                       <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 dark:text-green-400" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <h3 className="font-medium text-green-800 dark:text-green-200 mb-2 text-sm sm:text-base">
                         Order Placed Successfully! 🎉
                       </h3>
                       <p className="text-xs sm:text-sm text-green-700 dark:text-green-300 mb-3">
                         Your order has been received and is being processed. We will confirm shortly via email and phone number you provided.
                       </p>
                       <div className="text-xs text-green-600 dark:text-green-400 space-y-1">
                         <p><strong>Order ID:</strong> {order.id}</p>
                         <p className="break-all"><strong>Track anytime:</strong> <a href="/track" className="underline hover:no-underline">/track</a></p>
                       </div>
                     </div>
                   </div>
                 </div>
               )}

                             <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                 <div className="flex items-center gap-2">
                   <Badge className={statusConfig[currentStatus]?.color || 'bg-gray-100 text-gray-800'}>
                     {statusConfig[currentStatus]?.label || currentStatus}
                   </Badge>
                   <span className="text-sm text-muted-foreground">Current Status</span>
                 </div>
               </div>
               <div className="text-xs sm:text-sm text-muted-foreground space-y-1 sm:space-y-0 sm:flex sm:gap-4">
                 <span>Order #{order.id}</span>
                 <span>Placed on {new Date(order.created_at).toLocaleDateString()}</span>
                 <span>Total ৳{order.total_amount}</span>
               </div>

                             {/* Animated stepper - Mobile Optimized */}
               <div className="relative mt-4">
                 <div className="absolute left-4 right-4 top-4 h-0.5 bg-muted" />
                 <div className="flex justify-between">
                   {statusOrder.map((s, idx) => {
                     const Icon = statusConfig[s]?.icon || Package;
                     const reached = idx <= currentIndex;
                     const isCurrent = idx === currentIndex;
                     return (
                       <div key={s} className="flex flex-col items-center w-12 sm:w-14 text-center">
                         <div
                           className={`relative w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border ${
                             reached ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-muted'
                           } ${isCurrent ? 'animate-pulse' : ''}`}
                         >
                           <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                         </div>
                         <div className="mt-2 text-[9px] sm:text-[11px] leading-tight max-w-[3rem] sm:max-w-none">
                           {s === 'out_for_delivery' ? 'Out for Delivery' : s === 'Book Purchased' ? 'Purchased' : s}
                         </div>
                       </div>
                     );
                   })}
                 </div>
               </div>

                             {/* Tracking history - Mobile Optimized */}
               <div className="mt-6">
                 <h4 className="font-medium mb-3 text-base sm:text-lg">Updates</h4>
                 {tracking && tracking.length > 0 ? (
                   <div className="space-y-3">
                     {tracking.map((t) => {
                       const Icon = statusConfig[t.status]?.icon || Clock;
                       const color = statusConfig[t.status]?.color || 'bg-gray-100 text-gray-800';
                       return (
                         <div key={t.id} className="flex gap-2 sm:gap-3 pb-3 border-b last:border-b-0">
                           <div className={`p-1.5 sm:p-2 rounded-full ${color} flex-shrink-0`}>
                             <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                           </div>
                           <div className="flex-1 min-w-0">
                             <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                               <span className="font-medium text-sm">{statusConfig[t.status]?.label || t.status}</span>
                               <span className="text-xs sm:text-sm text-muted-foreground">
                                 {new Date(t.created_at).toLocaleDateString()} at {new Date(t.created_at).toLocaleTimeString()}
                               </span>
                             </div>
                             {t.message && (
                               <p className="text-xs sm:text-sm text-muted-foreground mt-1">{t.message}</p>
                             )}
                             {t.location && (
                               <div className="flex items-center gap-1 mt-1 text-xs sm:text-sm text-muted-foreground">
                                 <MapPin className="w-3 h-3" />
                                 <span className="break-words">{t.location}</span>
                               </div>
                             )}
                           </div>
                         </div>
                       );
                     })}
                   </div>
                 ) : (
                   <div className="text-sm text-muted-foreground">No updates yet. Please check back later.</div>
                 )}
               </div>

                             {/* Map embed - Mobile Optimized */}
               <div className="mt-6">
                 <h4 className="font-medium mb-3 text-base sm:text-lg">Live Location</h4>
                 {latestLocation ? (
                   <div className="aspect-video w-full overflow-hidden rounded-lg border">
                     <iframe
                       title="Order Location"
                       className="w-full h-full"
                       loading="lazy"
                       referrerPolicy="no-referrer-when-downgrade"
                       src={`https://www.google.com/maps?q=${encodeURIComponent(latestLocation)}&output=embed`}
                     />
                   </div>
                 ) : (
                   <div className="text-sm text-muted-foreground">Location not available yet.</div>
                 )}
               </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Track;


