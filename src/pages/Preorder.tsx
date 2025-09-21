import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { createBkashPayment } from '@/lib/payments';
import { db, Book } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Loader2, CheckCircle, MapPin, Package, CreditCard, Percent } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PreorderBook extends Book {
  selected: boolean;
}

interface CustomerForm {
  name: string;
  phone: string;
  email: string;
  address: string;
}

interface OrderSummary {
  selectedBooks: PreorderBook[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
}

export default function Preorder() {
  const PREORDER_PRICE = 249;
  const [books, setBooks] = useState<PreorderBook[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [selectedToAddId, setSelectedToAddId] = useState<number | null>(null);
  const [customerForm, setCustomerForm] = useState<CustomerForm>({
    name: '',
    phone: '',
    email: '',
    address: '',
  });
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({
    selectedBooks: [],
    subtotal: 0,
    deliveryCharge: 0,
    total: 0,
  });
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponInfo, setCouponInfo] = useState<null | { code: string; discount_type: 'percentage' | 'fixed'; discount_value: number }>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  // Calculate delivery charge based on address
  const calculateDeliveryCharge = (address: string): number => {
    const lowerAddress = address.toLowerCase();
    if (lowerAddress.trim().length === 0) {
      return 0; // Do not show delivery charge until address is provided
    }
    // Cities eligible for ৳55 delivery
    const keywordsLower = [
      'dhaka', 'dahak', 'daka', 'ঢাকা',
      'chattogram', 'chittagong', 'চট্টগ্রাম', 'চিটাগাং', 'ctg',
      "cox's bazar", 'cox bazar', 'coxsbazar', 'কক্সবাজার'
    ];
    const matched = keywordsLower.some((kw) => lowerAddress.includes(kw));
    return matched ? 55 : 85;
  };

  // Respect global theme; no page-level theme forcing

  // Load books from database
  useEffect(() => {
    const loadBooks = async () => {
      try {
        const allBooks = await db.getBooks();
        // Show ALL books from the table; enforce preorder price 249 visually and in order items
        const preorderBooks = allBooks
          .map((book) => ({ ...book, price: PREORDER_PRICE, selected: false }))
          .sort((a, b) => a.title.localeCompare(b.title));
        setBooks(preorderBooks);
      } catch (error) {
        console.error('Error loading books:', error);
        toast({
          title: "Error",
          description: "Failed to load books. Please refresh the page.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingBooks(false);
      }
    };

    loadBooks();
  }, []);

  // Update order summary when books selection changes
  useEffect(() => {
    const selectedBooks = books.filter(book => book.selected);
    const subtotal = selectedBooks.reduce((sum, book) => sum + book.price, 0);
    let deliveryCharge = calculateDeliveryCharge(customerForm.address);
    // Extra 85 taka delivery if more than 3 books are selected
    if (selectedBooks.length > 3) {
      deliveryCharge += 85;
    }
    // Recompute coupon discount when selection changes
    const computedDiscount = (() => {
      if (!couponInfo) return 0;
      if (couponInfo.discount_type === 'percentage') {
        return Math.floor(subtotal * (couponInfo.discount_value / 100));
      }
      // fixed discount applies to order total, capped by subtotal
      return Math.min(subtotal, Math.floor(couponInfo.discount_value));
    })();

    setCouponDiscount(computedDiscount);

    const total = Math.max(0, subtotal - computedDiscount) + deliveryCharge;

    setOrderSummary({
      selectedBooks,
      subtotal,
      deliveryCharge,
      total,
    });
  }, [books, customerForm.address, couponInfo]);

  const handleApplyCoupon = async () => {
    const code = couponCode.trim();
    if (!code) return;
    try {
      // Fetch and validate coupon metadata so users can apply before selecting books
      const coupons = await db.getCoupons();
      const found = coupons.find(c => c.code.toLowerCase() === code.toLowerCase() && c.is_active);
      if (!found) {
        toast({ title: "Invalid coupon", description: "Please check the code and try again.", variant: 'destructive' });
        setCouponInfo(null);
        return;
      }
      if (found.expires_at && new Date(found.expires_at) < new Date()) {
        toast({ title: "Expired coupon", description: "This coupon has expired.", variant: 'destructive' });
        setCouponInfo(null);
        return;
      }
      setCouponInfo({ code: found.code, discount_type: found.discount_type, discount_value: found.discount_value });
      toast({ title: "Coupon applied!", description: `${found.code} is active.` });
    } catch (e) {
      setCouponInfo(null);
    }
  };

  const handleBookSelection = (bookId: number, selected: boolean) => {
    setBooks(prev => 
      prev.map(book => 
        book.id === bookId ? { ...book, selected } : book
      )
    );
  };

  const handleAddSelectedBook = () => {
    if (!selectedToAddId) return;
    const alreadySelected = books.find(b => b.id === selectedToAddId)?.selected;
    if (alreadySelected) return;
    handleBookSelection(selectedToAddId, true);
  };

  const handleFormChange = (field: keyof CustomerForm, value: string) => {
    setCustomerForm(prev => ({ ...prev, [field]: value }));
  };

  const handleOrderNow = async () => {
    if (orderSummary.selectedBooks.length === 0) {
      toast({
        title: "No books selected",
        description: "Please select at least one book to proceed.",
        variant: "destructive",
      });
      return;
    }

    if (!customerForm.name || !customerForm.phone || !customerForm.address) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Create or get customer
      let customer = await db.getCustomerByPhone(customerForm.phone);
      if (!customer) {
        customer = await db.createCustomer({
          name: customerForm.name,
          phone: customerForm.phone,
          email: customerForm.email || undefined,
        });
      }

      // Create order
      const order = await db.createOrder({
        customer_id: customer.id,
        total_amount: orderSummary.total,
        original_amount: orderSummary.subtotal,
        discount_amount: 0,
        status: 'pending',
        payment_status: 'pending',
        payment_method: 'bkash',
        shipping_address: customerForm.address,
      });

      setOrderId(order.id);

      // Create order items
      for (const book of orderSummary.selectedBooks) {
        await db.createOrderItem({
          order_id: order.id,
          book_id: book.id,
          quantity: 1,
          unit_price: book.price,
        });
      }

      // Initialize bKash payment
      const payment = await createBkashPayment({
        orderId: order.id,
        amount: orderSummary.total,
        customerPhone: customerForm.phone,
        callbackUrl: `${window.location.origin}/payment/callback`,
      });

      // Redirect to bKash payment
      if (payment.bkashURL) {
        window.location.href = payment.bkashURL;
      } else {
        // Handle payment creation without URL (manual payment)
        setPaymentSuccess(true);
      }

    } catch (error) {
      console.error('Error creating order:', error);
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-600">Preorder Successful!</CardTitle>
              <CardDescription>
                Thank you for your preorder. Your order has been placed successfully.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
                <div className="space-y-2 text-left">
                  <div className="flex justify-between">
                    <span>Order ID:</span>
                    <span className="font-mono">#{orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer:</span>
                    <span>{customerForm.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phone:</span>
                    <span>{customerForm.phone}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total Amount:</span>
                    <span>৳{orderSummary.total}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Selected Books:</h4>
                <div className="space-y-1 text-sm">
                  {orderSummary.selectedBooks.map(book => (
                    <div key={book.id} className="flex justify-between">
                      <span>{book.title}</span>
                      <span>৳{book.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 md:py-12 px-3 md:px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 tracking-tight">
            Preorder Your Favorite Books
          </h1>
          <p className="text-sm md:text-xl text-gray-600 max-w-2xl mx-auto">
            Select from our curated collection of bestselling books. Each book is priced at just ৳249 with delivery across Bangladesh.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
          {/* Books Selection */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="relative p-4 sm:p-6">
                <CardTitle className="flex items-center gap-2 whitespace-nowrap text-base sm:text-lg">
                  <Package className="w-5 h-5" />
                  {(() => {
                    const selectedCount = books.filter(b => b.selected).length;
                    let displayEach = PREORDER_PRICE;
                    if (couponInfo) {
                      if (couponInfo.discount_type === 'percentage') {
                        displayEach = Math.max(0, PREORDER_PRICE - Math.floor(PREORDER_PRICE * (couponInfo.discount_value / 100)));
                      } else if (selectedCount > 0 && couponDiscount > 0) {
                        const perBookDisc = Math.floor(couponDiscount / selectedCount);
                        displayEach = Math.max(0, PREORDER_PRICE - perBookDisc);
                      }
                    }
                    return <>Select Books (৳{displayEach} each)</>;
                  })()}
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Choose the books you'd like to preorder
                </CardDescription>
                {/* Coupon controls: top-right; icon-only on mobile */}
                <div className="absolute right-4 top-4 flex items-center gap-2">
                  <div className="hidden sm:flex gap-2">
                    <Input
                      placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-36 sm:w-40 h-9 text-sm"
                    />
                    <Button type="button" className="h-9 px-3 text-sm" onClick={handleApplyCoupon} disabled={!couponCode.trim()}>Apply</Button>
                  </div>
                </div>
                {/* Mobile coupon row under title/description */}
                <div className="sm:hidden mt-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="h-9 text-sm"
                    />
                    <Button type="button" className="h-9 px-3 text-sm" onClick={handleApplyCoupon} disabled={!couponCode.trim()}>Apply</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingBooks ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                    <span className="ml-2">Loading books...</span>
                  </div>
                ) : books.length > 0 ? (
                  <div className="space-y-6">
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <Select onValueChange={(v) => setSelectedToAddId(Number(v))}>
                          <SelectTrigger aria-label="Select a book" className="h-9 text-sm">
                            <SelectValue placeholder="Select a book to add" />
                          </SelectTrigger>
                          <SelectContent side="bottom" align="start" position="popper" avoidCollisions={false}>
                            {books.map((b) => (
                              <SelectItem key={b.id} value={String(b.id)} disabled={b.selected}>
                                {b.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleAddSelectedBook} disabled={!selectedToAddId} className="h-9 px-3 text-xs sm:text-sm">
                        Add
                      </Button>
                    </div>

                     {selectedToAddId && (
                       <div className="mt-4 rounded-md border p-3 bg-white/60">
                         <p className="text-sm text-gray-600 mb-2">Preview:</p>
                         {(() => {
                           const previewBook = books.find(b => b.id === selectedToAddId)
                           if (!previewBook) return null
                           const imageSrc = previewBook.image_url || '/placeholder.svg'
                           return (
                             <div className="flex items-center gap-3">
                               <img
                                 src={imageSrc}
                                 alt={`${previewBook.title} cover`}
                                 className="w-24 h-32 object-cover rounded-md border bg-white"
                               />
                               <div className="min-w-0">
                                 <div className="font-medium truncate max-w-[220px]">{previewBook.title}</div>
                                 <div className="text-xs text-gray-500 truncate max-w-[220px]">by {previewBook.author}</div>
                               </div>
                             </div>
                           )
                         })()}
                       </div>
                     )}

                    <div className="rounded-md border p-4 bg-white/70">
                      <p className="text-sm text-gray-600 mb-3">
                        You can add multiple books. If you add more than 3 books, an extra ৳85 delivery charge applies.
                      </p>
                      {books.some(b => b.selected) ? (
                        <>
                          <div className="flex flex-wrap gap-2">
                          {books.filter(b => b.selected).map((b, _idx, arr) => {
                              const perBookDiscount = arr.length > 0 ? Math.floor(couponDiscount / arr.length) : 0;
                              const effectivePrice = Math.max(0, b.price - perBookDiscount);
                              return (
                                <div key={b.id} className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1">
                                  <span className="text-sm">{b.title}</span>
                                  <Badge variant="secondary">৳{effectivePrice}</Badge>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleBookSelection(b.id, false)}
                                >
                                  Remove
                                </Button>
                                </div>
                              );
                            })}
                          </div>

                          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                            {books.filter(b => b.selected).map((b) => {
                              const imageSrc = b.image_url || '/placeholder.svg'
                              return (
                                <div key={`img-${b.id}`} className="flex flex-col items-center">
                                  <img
                                    src={imageSrc}
                                    alt={`${b.title} cover`}
                                    className="w-24 h-32 object-cover rounded-md border bg-white"
                                  />
                                  <span className="mt-2 text-xs text-center line-clamp-2 max-w-[6rem]">{b.title}</span>
                                </div>
                              )
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-gray-500">No books selected yet. Use the dropdown above to add.</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No preorder books available at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Form & Summary */}
          <div className="space-y-6">
            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Customer Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={customerForm.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={customerForm.phone}
                    onChange={(e) => handleFormChange('phone', e.target.value)}
                    placeholder="01XXXXXXXXX"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerForm.email}
                    onChange={(e) => handleFormChange('email', e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <Label htmlFor="address">Delivery Address *</Label>
                  <Textarea
                    id="address"
                    value={customerForm.address}
                    onChange={(e) => handleFormChange('address', e.target.value)}
                    placeholder="Enter your complete delivery address"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Include "Dhaka" in address for ৳55 delivery, otherwise ৳85. If you select more than 3 books, an extra ৳85 delivery will apply.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                {orderSummary.selectedBooks.length > 0 ? (
                  <div className="space-y-4">
                    {/* Coupon */}
                    <div className="rounded-md border p-3 bg-white/70">
                      <div className="flex items-center gap-2 mb-2">
                        <Percent className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-medium">Have a coupon?</span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter coupon code"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                        />
                        <Button type="button" onClick={handleApplyCoupon} disabled={!couponCode.trim()}>Apply</Button>
                      </div>
                      {couponInfo && (
                        <p className="text-sm text-green-600 mt-2">Coupon applied: {couponInfo.code} ({couponInfo.discount_type === 'percentage' ? `${couponInfo.discount_value}%` : `৳${couponInfo.discount_value}`})</p>
                      )}
                    </div>

                     <div className="space-y-2">
                      <h4 className="font-semibold">Selected Books:</h4>
                                             {orderSummary.selectedBooks.map(book => (
                         <div key={book.id} className="flex justify-between text-sm">
                           <span className="truncate max-w-[200px]">{book.title}</span>
                           <span>
                             {couponDiscount > 0 ? (
                               (() => {
                                 const perBookDiscount = orderSummary.selectedBooks.length > 0 ? Math.floor(couponDiscount / orderSummary.selectedBooks.length) : 0;
                                 const effectivePrice = Math.max(0, book.price - perBookDiscount);
                                 return <>৳{effectivePrice}</>;
                               })()
                             ) : (
                               <>৳{book.price}</>
                             )}
                           </span>
                         </div>
                       ))}
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>৳{orderSummary.subtotal}</span>
                      </div>
                      {couponDiscount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Coupon discount:</span>
                          <span>-৳{couponDiscount}</span>
                        </div>
                      )}
                       {customerForm.address.trim().length > 0 && (
                         <div className="flex justify-between">
                           <span>Delivery Charge:</span>
                           <span>৳{orderSummary.deliveryCharge}</span>
                         </div>
                       )}
                      <Separator />
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total:</span>
                        <span>৳{orderSummary.total}</span>
                      </div>
                    </div>

                    <Button
                      onClick={handleOrderNow}
                      disabled={isLoading || orderSummary.selectedBooks.length === 0}
                      className="w-full"
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        `Order Now - ৳${orderSummary.total}`
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Select books to see order summary</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
