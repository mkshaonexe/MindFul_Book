import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase, db } from '@/lib/supabase';
import OrderTrackingComponent from './OrderTracking';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { CreditCard, Wallet, Eye, Filter, X } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface OrderWithDetails {
  order_id: number;
  total_amount: number;
  original_amount?: number;
  discount_amount?: number;
  status: string;
  payment_status: string;
  payment_method: string | null;
  shipping_address: string | null;
  order_date: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  quantity: number;
  unit_price: number;
  book_title: string;
  book_author: string;
  book_discount?: number;
  coupon_code?: string;
  coupon_description?: string;
  coupon_type?: string;
  coupon_value?: number;
}

const OrdersTable = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<string>('');
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<any>(null);

  // Calculate date range for filtering
  const getDateRange = (filter: string) => {
    const now = new Date();
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    
    switch (filter) {
      case '1d':
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        return { start: oneDayAgo.toISOString(), end: endDate.toISOString() };
      case '7d':
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return { start: sevenDaysAgo.toISOString(), end: endDate.toISOString() };
      case '30d':
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return { start: thirtyDaysAgo.toISOString(), end: endDate.toISOString() };
      default:
        return null;
    }
  };

  const { data: orders, isLoading, error, refetch } = useQuery<OrderWithDetails[]>({
    queryKey: ['admin-orders', statusFilter, paymentMethodFilter, dateFilter],
    queryFn: async () => {
      // Get order details using the new function
      const orderDetails = await db.getOrderDetails();
      
      // Apply filters
      let filteredOrders = orderDetails;

      if (statusFilter !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
      }

      if (paymentMethodFilter !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.payment_method === paymentMethodFilter);
      }

      // Apply date filter
      const dateRange = getDateRange(dateFilter);
      if (dateRange) {
        filteredOrders = filteredOrders.filter(order => {
          const orderDate = new Date(order.order_date);
          const startDate = new Date(dateRange.start);
          const endDate = new Date(dateRange.end);
          return orderDate >= startDate && orderDate <= endDate;
        });
      }

      return filteredOrders;
    },
  });

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      console.error('Error updating order status:', error);
    } else {
      refetch();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'purchased': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'out_for_delivery': return 'bg-orange-100 text-orange-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) return <div>Loading orders...</div>;
  if (error) return <div>Error loading orders: {error.message}</div>;

  // Group orders by order_id
  const groupedOrders = orders?.reduce((acc, order) => {
    if (!acc[order.order_id]) {
      acc[order.order_id] = {
        ...order,
        items: [],
      };
    }
    acc[order.order_id].items.push({
      book_title: order.book_title,
      book_author: order.book_author,
      quantity: order.quantity,
      unit_price: order.unit_price,
    });
    return acc;
  }, {} as Record<number, any>) || {};

  // Calculate payment method statistics
  const paymentMethodStats = orders?.reduce((acc, order) => {
    const method = order.payment_method || 'unknown';
    acc[method] = (acc[method] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Order Management
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
            {(statusFilter !== 'all' || paymentMethodFilter !== 'all' || dateFilter !== 'all') && (
              <Badge variant="secondary" className="ml-1">
                {[statusFilter !== 'all' ? 1 : 0, paymentMethodFilter !== 'all' ? 1 : 0, dateFilter !== 'all' ? 1 : 0].reduce((a, b) => a + b, 0)}
              </Badge>
            )}
          </Button>
        </CardTitle>
        
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleContent className="space-y-4 mt-4">
            {/* Status Filter */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-gray-700 min-w-fit">Status:</span>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant={statusFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('all')}
                  >
                    All
                  </Button>
                  <Button 
                    variant={statusFilter === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('pending')}
                  >
                    Pending
                  </Button>
                  <Button 
                    variant={statusFilter === 'confirmed' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('confirmed')}
                  >
                    Confirmed
                  </Button>
                  <Button 
                    variant={statusFilter === 'processing' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('processing')}
                  >
                    Processing
                  </Button>
                  <Button 
                    variant={statusFilter === 'shipped' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter('shipped')}
                  >
                    Shipped
                  </Button>
                </div>
              </div>
            </div>

            {/* Payment Method Filter */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-blue-700 min-w-fit">Payment Method:</span>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant={paymentMethodFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPaymentMethodFilter('all')}
                  >
                    All
                  </Button>
                  <Button 
                    variant={paymentMethodFilter === 'bkash' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPaymentMethodFilter('bkash')}
                  >
                    bKash
                  </Button>
                  <Button 
                    variant={paymentMethodFilter === 'cod' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPaymentMethodFilter('cod')}
                  >
                    Cash on Delivery
                  </Button>
                </div>
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-green-700 min-w-fit">Date Range:</span>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant={dateFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateFilter('all')}
                  >
                    All Time
                  </Button>
                  <Button 
                    variant={dateFilter === '1d' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateFilter('1d')}
                  >
                    1D
                  </Button>
                  <Button 
                    variant={dateFilter === '7d' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateFilter('7d')}
                  >
                    7D
                  </Button>
                  <Button 
                    variant={dateFilter === '30d' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDateFilter('30d')}
                  >
                    30D
                  </Button>
                </div>
              </div>
            </div>

            {/* Reset Filters */}
            <div className="flex justify-end">
              <Button 
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('all');
                  setPaymentMethodFilter('all');
                  setDateFilter('all');
                }}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Reset Filters
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardHeader>
      <CardContent>
        {/* Payment Method Statistics */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-600">Total Orders</div>
            <div className="text-2xl font-bold text-gray-900">{Object.keys(groupedOrders).length}</div>
          </div>
          <div className="bg-pink-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-pink-600">bKash Orders</div>
            <div className="text-2xl font-bold text-pink-900">{paymentMethodStats.bkash || 0}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-green-600">Cash on Delivery</div>
            <div className="text-2xl font-bold text-green-900">{paymentMethodStats.cod || 0}</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-600">Other Methods</div>
            <div className="text-2xl font-bold text-gray-900">
              {Object.keys(groupedOrders).length - (paymentMethodStats.bkash || 0) - (paymentMethodStats.cod || 0)}
            </div>
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.values(groupedOrders).map((order) => (
              <TableRow key={order.order_id}>
                <TableCell>#{order.order_id}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.customer_name}</div>
                    <div className="text-sm text-gray-500">{order.customer_phone}</div>
                    {order.customer_email && (
                      <div className="text-sm text-gray-500">{order.customer_email}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {order.items.map((item: any, index: number) => (
                    <div key={index} className="text-sm">
                      {item.book_title} x{item.quantity}
                    </div>
                  ))}
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">৳{order.total_amount}</div>
                    {order.original_amount && order.original_amount !== order.total_amount && (
                      <div className="text-xs text-gray-500">
                        Original: ৳{order.original_amount}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {order.discount_amount && order.discount_amount > 0 ? (
                    <div>
                      <div className="text-green-600 font-medium">-৳{order.discount_amount}</div>
                      {order.coupon_code && (
                        <div className="text-xs text-gray-500">Code: {order.coupon_code}</div>
                      )}
                      {order.book_discount && order.book_discount > 0 && (
                        <div className="text-xs text-gray-500">Book: {order.book_discount}% off</div>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400">None</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={getStatusColor(order.status)}>
                    {order.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="mb-1">
                      <Badge className={getPaymentStatusColor(order.payment_status)}>
                        {order.payment_status}
                      </Badge>
                    </div>
                    <div className="text-sm">
                      {order.payment_method ? (
                        <>
                          <span className="text-gray-600">Method: </span>
                          <Badge 
                            variant="outline" 
                            className={`text-xs flex items-center gap-1 ${
                              order.payment_method === 'bkash' 
                                ? 'border-pink-300 text-pink-700 bg-pink-50' 
                                : order.payment_method === 'cod' 
                                ? 'border-green-300 text-green-700 bg-green-50'
                                : 'border-gray-300 text-gray-700 bg-gray-50'
                            }`}
                          >
                            {order.payment_method === 'bkash' ? (
                              <>
                                <Wallet className="w-3 h-3" />
                                bKash
                              </>
                            ) : order.payment_method === 'cod' ? (
                              <>
                                <CreditCard className="w-3 h-3" />
                                Cash on Delivery
                              </>
                            ) : (
                              <>
                                <CreditCard className="w-3 h-3" />
                                {order.payment_method}
                              </>
                            )}
                          </Badge>
                        </>
                      ) : (
                        <span className="text-gray-400 text-xs">No method specified</span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {new Date(order.order_date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                                         <TooltipProvider>
                       <Tooltip>
                         <TooltipTrigger asChild>
                           <Dialog>
                             <DialogTrigger asChild>
                               <Button
                                 size="sm"
                                 variant="outline"
                                 className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                                 onClick={() => {
                                   setSelectedOrderForDetails(order);
                                 }}
                               >
                                 <Eye className="w-4 h-4" />
                               </Button>
                             </DialogTrigger>
                             <DialogContent className="max-w-4xl">
                               <DialogHeader>
                                 <DialogTitle className="flex items-center gap-3">
                                   <span>Order Details - #{order.order_id}</span>
                                   <Badge variant="outline" className="text-sm">
                                     {order.customer_name}
                                   </Badge>
                                   <Badge variant="outline" className="text-sm">
                                     Total: ৳{order.total_amount}
                                   </Badge>
                                 </DialogTitle>
                                 <DialogClose asChild>
                                   <Button variant="ghost" size="sm" className="absolute right-4 top-4">
                                     ✕
                                   </Button>
                                 </DialogClose>
                               </DialogHeader>
                               {selectedOrderForDetails && (
                                 <div className="space-y-6">
                                   {/* Customer Information */}
                                   <div className="bg-gray-50 p-4 rounded-lg">
                                     <h3 className="text-lg font-semibold mb-3 text-gray-800">Customer Information</h3>
                                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                       <div>
                                         <label className="text-sm font-medium text-gray-600">Name</label>
                                         <p className="text-gray-900">{selectedOrderForDetails.customer_name}</p>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-gray-600">Phone</label>
                                         <p className="text-gray-900">{selectedOrderForDetails.customer_phone}</p>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-gray-600">Email</label>
                                         <p className="text-gray-900">{selectedOrderForDetails.customer_email || 'Not provided'}</p>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-gray-600">Shipping Address</label>
                                         <p className="text-gray-900">{selectedOrderForDetails.shipping_address || 'Not provided'}</p>
                                       </div>
                                     </div>
                                   </div>

                                   {/* Order Information */}
                                   <div className="bg-blue-50 p-4 rounded-lg">
                                     <h3 className="text-lg font-semibold mb-3 text-blue-800">Order Information</h3>
                                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                       <div>
                                         <label className="text-sm font-medium text-blue-600">Order ID</label>
                                         <p className="text-blue-900 font-mono">#{selectedOrderForDetails.order_id}</p>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-blue-600">Order Date</label>
                                         <p className="text-blue-900">{new Date(selectedOrderForDetails.order_date).toLocaleDateString()}</p>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-blue-600">Status</label>
                                         <Badge className={getStatusColor(selectedOrderForDetails.status)}>
                                           {selectedOrderForDetails.status.replace('_', ' ')}
                                         </Badge>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-blue-600">Payment Status</label>
                                         <Badge className={getPaymentStatusColor(selectedOrderForDetails.payment_status)}>
                                           {selectedOrderForDetails.payment_status}
                                         </Badge>
                                       </div>
                                     </div>
                                   </div>

                                   {/* Payment Information */}
                                   <div className="bg-green-50 p-4 rounded-lg">
                                     <h3 className="text-lg font-semibold mb-3 text-green-800">Payment Information</h3>
                                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                       <div>
                                         <label className="text-sm font-medium text-green-600">Payment Method</label>
                                         <div className="flex items-center gap-2">
                                           {selectedOrderForDetails.payment_method ? (
                                             <Badge 
                                               variant="outline" 
                                               className={`${
                                                 selectedOrderForDetails.payment_method === 'bkash' 
                                                   ? 'border-pink-300 text-pink-700 bg-pink-50' 
                                                   : selectedOrderForDetails.payment_method === 'cod' 
                                                   ? 'border-green-300 text-green-700 bg-green-50'
                                                   : 'border-gray-300 text-gray-700 bg-gray-50'
                                               }`}
                                             >
                                               {selectedOrderForDetails.payment_method === 'bkash' ? (
                                                 <>
                                                   <Wallet className="w-3 h-3" />
                                                   bKash
                                                 </>
                                               ) : selectedOrderForDetails.payment_method === 'cod' ? (
                                                 <>
                                                   <CreditCard className="w-3 h-3" />
                                                   Cash on Delivery
                                                 </>
                                               ) : (
                                                 <>
                                                   <CreditCard className="w-3 h-3" />
                                                   {selectedOrderForDetails.payment_method}
                                                 </>
                                               )}
                                             </Badge>
                                           ) : (
                                             <span className="text-gray-400">No method specified</span>
                                           )}
                                         </div>
                                       </div>
                                       <div>
                                         <label className="text-sm font-medium text-green-600">Total Amount</label>
                                         <p className="text-green-900 font-semibold text-lg">৳{selectedOrderForDetails.total_amount}</p>
                                       </div>
                                       {selectedOrderForDetails.original_amount && selectedOrderForDetails.original_amount !== selectedOrderForDetails.total_amount && (
                                         <div>
                                           <label className="text-sm font-medium text-green-600">Original Amount</label>
                                           <p className="text-green-900 line-through">৳{selectedOrderForDetails.original_amount}</p>
                                         </div>
                                       )}
                                       {selectedOrderForDetails.discount_amount && selectedOrderForDetails.discount_amount > 0 && (
                                         <div>
                                           <label className="text-sm font-medium text-green-600">Discount Applied</label>
                                           <p className="text-green-900">-৳{selectedOrderForDetails.discount_amount}</p>
                                         </div>
                                       )}
                                     </div>
                                   </div>

                                   {/* Book Details */}
                                   <div className="bg-purple-50 p-4 rounded-lg">
                                     <h3 className="text-lg font-semibold mb-3 text-purple-800">Book Details</h3>
                                     <div className="space-y-3">
                                       {selectedOrderForDetails.items.map((item: any, index: number) => (
                                         <div key={index} className="border border-purple-200 rounded-lg p-3 bg-white">
                                           <div className="flex justify-between items-start">
                                             <div className="flex-1">
                                               <h4 className="font-medium text-purple-900">{item.book_title}</h4>
                                               <p className="text-sm text-purple-600">by {item.book_author}</p>
                                               <div className="flex gap-4 mt-2 text-sm">
                                                 <span className="text-purple-600">Quantity: {item.quantity}</span>
                                                 <span className="text-purple-600">Unit Price: ৳{item.unit_price}</span>
                                                 <span className="text-purple-600 font-medium">Subtotal: ৳{item.quantity * item.unit_price}</span>
                                               </div>
                                             </div>
                                           </div>
                                         </div>
                                       ))}
                                     </div>
                                   </div>

                                   {/* Coupon Information */}
                                   {(selectedOrderForDetails.coupon_code || selectedOrderForDetails.book_discount) && (
                                     <div className="bg-yellow-50 p-4 rounded-lg">
                                       <h3 className="text-lg font-semibold mb-3 text-yellow-800">Discount Information</h3>
                                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                         {selectedOrderForDetails.coupon_code && (
                                           <div>
                                             <label className="text-sm font-medium text-yellow-600">Coupon Code</label>
                                             <p className="text-yellow-900 font-mono">{selectedOrderForDetails.coupon_code}</p>
                                             {selectedOrderForDetails.coupon_description && (
                                               <p className="text-sm text-yellow-700">{selectedOrderForDetails.coupon_description}</p>
                                             )}
                                           </div>
                                         )}
                                         {selectedOrderForDetails.book_discount && selectedOrderForDetails.book_discount > 0 && (
                                           <div>
                                             <label className="text-sm font-medium text-yellow-600">Book Discount</label>
                                             <p className="text-yellow-900">{selectedOrderForDetails.book_discount}% off</p>
                                           </div>
                                         )}
                                       </div>
                                     </div>
                                   )}
                                 </div>
                               )}
                             </DialogContent>
                           </Dialog>
                         </TooltipTrigger>
                         <TooltipContent>
                           <p>View Order Details</p>
                         </TooltipContent>
                       </Tooltip>
                     </TooltipProvider>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedOrderId(order.order_id);
                            setSelectedOrderStatus(order.status);
                          }}
                        >
                          Track
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl">
                        <DialogHeader>
                          <DialogTitle>Order Tracking</DialogTitle>
                        </DialogHeader>
                        {selectedOrderId && (
                          <OrderTrackingComponent 
                            orderId={selectedOrderId} 
                            currentStatus={selectedOrderStatus}
                          />
                        )}
                      </DialogContent>
                    </Dialog>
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

export default OrdersTable; 