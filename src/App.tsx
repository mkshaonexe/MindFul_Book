import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import RequireAdmin from "@/components/auth/RequireAdmin";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminBooks from "./pages/admin/Books";
import AdminCoupons from "./pages/admin/Coupons";
import AdminBookRequests from "./pages/admin/BookRequests";
import AdminAnalytics from "./pages/admin/Analytics";
import NotFound from "./pages/NotFound";
import Track from "./pages/Track";
import AllBooks from "./pages/AllBooks";
import Shop from "./pages/Shop";
import PaymentCallback from "./pages/PaymentCallback";
import Preorder from "./pages/Preorder";
import FAQ from "./pages/FAQ";
import CartPage from "./pages/Cart";
import CheckoutPage from "./pages/Checkout";
import { CartProvider } from "./hooks/useCart";
import BookDetail from "./pages/BookDetail";
import { useVisitorTracking } from "./hooks/useVisitorTracking";

const queryClient = new QueryClient();

// Component to enable visitor tracking inside router context
const AppWithTracking = () => {
  useVisitorTracking(); // This will track visitors and page views
  
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />
      
      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="books" element={<AdminBooks />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="book-requests" element={<AdminBookRequests />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Route>
      
      <Route path="/track" element={<Track />} />
      <Route path="/allbooks" element={<AllBooks />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/preorder" element={<Preorder />} />
      <Route path="/:slug" element={<BookDetail />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/payment/callback" element={<PaymentCallback />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CartProvider>
        <BrowserRouter>
          <AppWithTracking />
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
