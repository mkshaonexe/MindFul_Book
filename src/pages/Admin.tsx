import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase, db } from '@/lib/supabase';
import OrdersTable from '@/components/admin/OrdersTable';
import BookManagement from '@/components/admin/BookManagement';
import CouponManagement from '@/components/admin/CouponManagement';
import BookRequestManagement from '@/components/admin/BookRequestManagement';
import SimpleRevenueChart from '@/components/admin/SimpleRevenueChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShoppingCart, 
  BookOpen, 
  Ticket, 
  MessageSquare, 
  BarChart3, 
  Menu,
  X,
  Home,
  Users,
  DollarSign,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const AdminFixed = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Auto-hide sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
        setSidebarCollapsed(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Analytics queries
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [ordersResult, visitorStats, revenueResult, booksResult] = await Promise.all([
        supabase.from('orders').select('count', { count: 'exact' }),
        db.getVisitorStats(),
        supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
        supabase.from('books').select('count', { count: 'exact' }),
      ]);

      const totalRevenue = revenueResult.data?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

      return {
        totalOrders: ordersResult.count || 0,
        totalVisitors: visitorStats?.total_visitors || 0,
        totalBooks: booksResult.count || 0,
        totalRevenue,
        visitorStats: visitorStats || {},
      };
    },
  });

  // Date range selection for analytics
  const [fromDate, setFromDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 13);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  // Quick date range setter for 1D / 7D / 30D
  const setQuickRange = (daysBack: number) => {
    const today = new Date();
    const endStr = today.toISOString().slice(0, 10);
    const start = new Date();
    // daysBack is inclusive; 1 => today..today, 7 => today-6..today
    start.setDate(today.getDate() - (daysBack - 1));
    const startStr = start.toISOString().slice(0, 10);
    setFromDate(startStr);
    setToDate(endStr);
  };

  // Paid orders for chart within date range (aggregated client-side)
  const { data: paidOrders, isLoading: isLoadingOrders, error: ordersError } = useQuery({
    queryKey: ['paid-orders', fromDate, toDate],
    queryFn: async () => {
      const from = new Date(fromDate + 'T00:00:00');
      const to = new Date(toDate + 'T23:59:59');
      
      // First, let's check if there are any orders at all
      const { data: allOrders, error: allOrdersError } = await supabase
        .from('orders')
        .select('created_at,total_amount,payment_status')
        .gte('created_at', from.toISOString())
        .lte('created_at', to.toISOString())
        .order('created_at', { ascending: true });
      
      if (allOrdersError) throw allOrdersError;
      
      // Filter for paid orders
      const paidOrders = allOrders?.filter(order => order.payment_status === 'paid') || [];
      
      console.log('Orders Debug:', {
        from: from.toISOString(),
        to: to.toISOString(),
        allOrders: allOrders?.length || 0,
        paidOrders: paidOrders.length,
        sampleOrder: allOrders?.[0],
        paymentStatuses: allOrders?.map(o => o.payment_status)
      });
      
      return paidOrders;
    },
    // Re-run when date range changes
    refetchOnWindowFocus: false,
    staleTime: 0,
    gcTime: 0,
  });

  // Build series for selected date range (inclusive)
  const start = new Date(fromDate + 'T00:00:00');
  const end = new Date(toDate + 'T00:00:00');
  const diffDays = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  const days = Array.from({ length: diffDays + 1 }).map((_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const grouped = (paidOrders || []).reduce<Record<string, number>>((acc, row: any) => {
    const key = new Date(row.created_at).toISOString().slice(0, 10);
    // Only include paid revenue (matches Total Revenue card)
    acc[key] = (acc[key] || 0) + Number(row.total_amount || 0);
    return acc;
  }, {});

  const salesData = days.map((d) => ({ date: d.slice(5), revenue: Number((grouped[d] || 0).toFixed(2)) }));

  // Debug logging
  console.log('Revenue Analytics Debug:', {
    fromDate,
    toDate,
    diffDays,
    days,
    paidOrders: paidOrders?.length || 0,
    grouped,
    salesData,
    isLoadingOrders,
    ordersError
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['recent-orders'],
    queryFn: async () => {
      const orderDetails = await db.getOrderDetails();
      return orderDetails.slice(0, 5); // Get first 5 orders
    },
  });

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, color: 'text-blue-400' },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, color: 'text-green-400' },
    { id: 'books', label: 'Books', icon: BookOpen, color: 'text-purple-400' },
    { id: 'coupons', label: 'Coupons', icon: Ticket, color: 'text-orange-400' },
    { id: 'requests', label: 'Book Requests', icon: MessageSquare, color: 'text-indigo-400' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'text-red-400' },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Orders</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-blue-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats?.totalOrders || 0}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Visitors</CardTitle>
                  <Users className="h-4 w-4 text-green-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats?.totalVisitors || 0}</div>
                  <p className="text-xs text-gray-400 mt-1">
                    {stats?.visitorStats?.unique_visitors_today || 0} today, {stats?.visitorStats?.unique_visitors_week || 0} this week
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Books</CardTitle>
                  <BookOpen className="h-4 w-4 text-purple-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats?.totalBooks || 0}</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-red-400" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">৳{stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Chart */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-white">Revenue Analytics ({fromDate} → {toDate})</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-300">From:</label>
                    <input 
                      type="date" 
                      value={fromDate} 
                      onChange={(e) => setFromDate(e.target.value)} 
                      className="border rounded-lg px-3 py-2 text-sm bg-gray-700 border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-300">To:</label>
                    <input 
                      type="date" 
                      value={toDate} 
                      onChange={(e) => setToDate(e.target.value)} 
                      className="border rounded-lg px-3 py-2 text-sm bg-gray-700 border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                    />
                  </div>
                </div>
                <SimpleRevenueChart 
                  salesData={salesData}
                  isLoading={isLoadingOrders}
                  error={ordersError}
                  fromDate={fromDate}
                  toDate={toDate}
                  totalOrders={paidOrders?.length || 0}
                  totalRevenue={stats?.totalRevenue || 0}
                />
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-white">Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentOrders?.length > 0 ? recentOrders.map((order) => (
                    <div key={order.order_id} className="flex justify-between items-center p-4 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors">
                      <div>
                        <div className="font-medium text-white">Order #{order.order_id}</div>
                        <div className="text-sm text-gray-400">{order.customer_name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-white">৳{order.total_amount}</div>
                        <div className="text-sm text-gray-400">{order.status}</div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center text-gray-400 py-8">
                      No recent orders found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'orders':
        return <OrdersTable />;
      case 'books':
        return <BookManagement />;
      case 'coupons':
        return <CouponManagement />;
      case 'requests':
        return <BookRequestManagement />;
      case 'analytics':
        return (
          <div className="space-y-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-white">Revenue Analytics ({fromDate} → {toDate})</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-300">From:</label>
                    <input 
                      type="date" 
                      value={fromDate} 
                      onChange={(e) => setFromDate(e.target.value)} 
                      className="border rounded-lg px-3 py-2 text-sm bg-gray-700 border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-300">To:</label>
                    <input 
                      type="date" 
                      value={toDate} 
                      onChange={(e) => setToDate(e.target.value)} 
                      className="border rounded-lg px-3 py-2 text-sm bg-gray-700 border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                    />
                  </div>
                </div>
                <SimpleRevenueChart 
                  salesData={salesData}
                  isLoading={isLoadingOrders}
                  error={ordersError}
                  fromDate={fromDate}
                  toDate={toDate}
                  totalOrders={paidOrders?.length || 0}
                  totalRevenue={stats?.totalRevenue || 0}
                />
              </CardContent>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-md bg-gray-800 shadow-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition-colors"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 bg-gray-800 shadow-xl transform transition-all duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
        <div className="flex flex-col h-full">
          {/* Logo/Brand */}
          <div className="flex items-center justify-center h-16 px-6 border-b border-gray-700">
            {sidebarCollapsed ? (
              <h1 className="text-xl font-bold text-white">A</h1>
            ) : (
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 hover:bg-gray-700 ${
                    activeSection === item.id
                      ? 'bg-blue-600 text-white border-r-2 border-blue-400'
                      : 'text-gray-300 hover:text-white'
                  }`}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon className={`h-5 w-5 ${activeSection === item.id ? 'text-white' : item.color}`} />
                  {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Toggle Button */}
          <div className="p-4 border-t border-gray-700">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span className="text-sm">Collapse</span>
                </>
              )}
            </button>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-700">
            <div className="text-center text-sm text-gray-400">
              {sidebarCollapsed ? "MB" : "Mindfulbook Admin"}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={`transition-all duration-300 ${
        sidebarOpen 
          ? sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
          : 'ml-0'
      }`}>
        <div className="p-6">
          {/* Header */}
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white">
                {navigationItems.find(item => item.id === activeSection)?.label || 'Dashboard'}
              </h1>
              <p className="text-gray-400 mt-2">
                Manage your bookstore operations and view analytics
              </p>
            </div>
            {/* Quick Date Ranges */}
            <div className="flex items-center gap-2">
              <button
                className="px-3 py-1.5 rounded-md bg-gray-800 text-gray-200 border border-gray-700 hover:bg-gray-700 text-sm"
                onClick={() => setQuickRange(1)}
              >
                1D
              </button>
              <button
                className="px-3 py-1.5 rounded-md bg-gray-800 text-gray-200 border border-gray-700 hover:bg-gray-700 text-sm"
                onClick={() => setQuickRange(7)}
              >
                7D
              </button>
              <button
                className="px-3 py-1.5 rounded-md bg-gray-800 text-gray-200 border border-gray-700 hover:bg-gray-700 text-sm"
                onClick={() => setQuickRange(30)}
              >
                30D
              </button>
            </div>
          </div>

          {/* Content */}
          {renderContent()}
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminFixed;
