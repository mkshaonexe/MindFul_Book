import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { executeBkashPayment } from "@/lib/payments";
import { db, supabase } from "@/lib/supabase";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, MessageCircle, Smartphone } from "lucide-react";

const PaymentCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>("Processing payment...");
  const [orderData, setOrderData] = useState<any>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const paymentID = params.get("paymentID") || params.get("paymentId") || undefined;
    if (!paymentID) {
      setStatus("Missing paymentID in callback");
      return;
    }

    // Handle real bKash callback
    (async () => {
      try {
        const result = await executeBkashPayment(paymentID);
        // Expect merchantInvoiceNumber to be our orderId (we sent it in create)
        const orderIdFromInvoice = Number(result?.merchantInvoiceNumber);
        if (result && result.transactionStatus === "Completed") {
          if (orderIdFromInvoice && Number.isFinite(orderIdFromInvoice)) {
            // Mark order as confirmed & paid; also add a tracking entry
            try {
              await supabase
                .from("orders")
                .update({ status: "confirmed", payment_status: "paid" })
                .eq("id", orderIdFromInvoice);
              await db.updateOrderStatus(orderIdFromInvoice, "confirmed", "Payment received via bKash");
              
              // Fetch order details for display
              const { data: order } = await supabase
                .from("orders")
                .select(`
                  *,
                  customers (name, phone, email),
                  order_items (quantity, unit_price, books (title))
                `)
                .eq("id", orderIdFromInvoice)
                .single();
                
              if (order) {
                setOrderData(order);
                setPaymentSuccess(true);
              }
            } catch (_) {
              // Swallow DB errors here; UI status still success
            }
          }
          setStatus("Payment successful! Thank you.");
        } else {
          setStatus("Payment could not be completed.");
        }
      } catch (e: any) {
        setStatus(`Payment error: ${e?.message || e}`);
      }
    })();
  }, [params]);

  if (paymentSuccess && orderData) {
    return (
      <>
        <Header onRequestBook={() => navigate("/")} />
        <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4">
          <div className="max-w-md mx-auto">
            <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-8 text-center">
              {/* Success Icon */}
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>

              {/* Success Message */}
              <h1 className="text-2xl font-bold text-white mb-2">
                Order Placed Successfully! 🎉
              </h1>
              <p className="text-gray-300 mb-6">
                Your order has been received and is being processed.
              </p>

              {/* Order Details */}
              <div className="text-left space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-green-400 font-medium">Order ID:</span>
                  <span className="font-semibold text-white">{orderData.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-400 font-medium">Status:</span>
                  <span className="capitalize text-white">{orderData.status}</span>
                </div>
              </div>

              {/* Customer Details */}
              <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold text-white mb-3">Order Details:</h3>
                <div className="space-y-2 text-sm">
                  <div className="text-gray-300">
                    <span className="font-medium text-gray-200">Name:</span> {orderData.customers?.name}
                  </div>
                  <div className="text-gray-300">
                    <span className="font-medium text-gray-200">Phone:</span> {orderData.customers?.phone}
                  </div>
                  <div className="text-gray-300">
                    <span className="font-medium text-gray-200">Email:</span> {orderData.customers?.email}
                  </div>
                  <div className="text-gray-300">
                    <span className="font-medium text-gray-200">Address:</span> {orderData.shipping_address}
                  </div>
                </div>
              </div>

              {/* What's Next */}
              <div className="bg-blue-900/30 border border-blue-700/50 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold text-blue-300 mb-3 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  What happens next?
                </h3>
                <ul className="text-sm text-blue-200 space-y-1">
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>We will confirm your order shortly via email and WhatsApp</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>You'll receive updates on your phone: {orderData.customers?.phone}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>•</span>
                    <span>Track your order anytime using the button below</span>
                  </li>
                </ul>
              </div>

              {/* Track Order Link */}
              <div className="text-sm text-green-400 mb-6">
                <span className="font-medium">Track your order:</span>{" "}
                <button 
                  onClick={() => navigate(`/track?orderId=${orderData.id}`)}
                  className="underline hover:text-green-300 text-green-400"
                >
                  Click here to track
                </button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={() => navigate("/")}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Continue Shopping
                </Button>
                <Button 
                  onClick={() => navigate(`/track?orderId=${orderData.id}`)}
                  variant="outline"
                  className="border-green-400 text-green-400 hover:bg-green-400/10"
                >
                  Track Order
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header onRequestBook={() => navigate("/")} />
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-8 text-center">
            <h1 className="text-2xl font-semibold mb-4 text-white">Payment Status</h1>
            <div className="text-gray-300">{status}</div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default PaymentCallback;



