import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase, db } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SimpleRevenueChart from '@/components/admin/SimpleRevenueChart';
import { 
  ShoppingCart, 
  BookOpen, 
  Users,
  DollarSign,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();

  // Analytics queries
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [ordersResult, revenueResult, booksResult] = await Promise.all([
        supabase.from('orders').select('count', { count: 'exact' }),
        supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
        supabase.from('books').select('count', { count: 'exact' }),
      ]);

      // Temporarily disabled until DB setup - uncomment after running VISITOR_TRACKING_DB_SETUP.sql
      // const visitorStats = await db.getVisitorStats();
      const visitorStats = { total_visitors: 0, unique_visitors_today: 0, unique_visitors_week: 0 };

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
    start.setDate(today.getDate() - (daysBack - 1));
    const startStr = start.toISOString().slice(0, 10);
    setFromDate(startStr);
    setToDate(endStr);
  };

  // Paid orders for chart within date range
  const { data: paidOrders, isLoading: isLoadingOrders, error: ordersError } = useQuery({
    queryKey: ['paid-orders', fromDate, toDate],
    queryFn: async () => {
      const from = new Date(fromDate + 'T00:00:00');
      const to = new Date(toDate + 'T23:59:59');
      
      const { data: allOrders, error: allOrdersError } = await supabase
        .from('orders')
        .select('created_at,total_amount,payment_status')
        .gte('created_at', from.toISOString())
        .lte('created_at', to.toISOString())
        .order('created_at', { ascending: true });
      
      if (allOrdersError) throw allOrdersError;
      
      // Filter for paid orders
      const paidOrders = allOrders?.filter(order => order.payment_status === 'paid') || [];
      return paidOrders;
    },
  });

  // Build sales data for chart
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
    acc[key] = (acc[key] || 0) + Number(row.total_amount || 0);
    return acc;
  }, {});

  const salesData = days.map((d) => ({ date: d.slice(5), revenue: Number((grouped[d] || 0).toFixed(2)) }));

  // Recent orders query
  const { data: recentOrders } = useQuery({
    queryKey: ['recent-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('order_details_with_coupons')
        .select('*')
        .order('order_date', { ascending: false })
        .limit(5);
      
      if (error) throw error;
      
      // Group by order_id to avoid duplicates
      const grouped = data?.reduce((acc, order) => {
        if (!acc[order.order_id]) {
          acc[order.order_id] = order;
        }
        return acc;
      }, {} as Record<number, any>) || {};
      
      return Object.values(grouped);
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400">Manage your bookstore operations and view analytics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer" onClick={() => navigate('/admin/orders')}>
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

        <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer" onClick={() => navigate('/admin/books')}>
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
            <DollarSign className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">৳{stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
          </CardContent>
        </Card>
      </div>

      {/* Date Range Controls */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Revenue Analytics ({fromDate} → {toDate})</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setQuickRange(1)}>1D</Button>
            <Button size="sm" variant="outline" onClick={() => setQuickRange(7)}>7D</Button>
            <Button size="sm" variant="outline" onClick={() => setQuickRange(30)}>30D</Button>
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-gray-400">From:</span>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-auto bg-gray-700 border-gray-600 text-white"
            />
            <span className="text-sm text-gray-400">To:</span>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-auto bg-gray-700 border-gray-600 text-white"
            />
          </div>
        </CardHeader>
        <CardContent>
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
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold text-white">Recent Orders</CardTitle>
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/orders')}>
            View All Orders
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentOrders?.map((order) => (
              <div key={order.order_id} className="flex justify-between items-center p-4 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors">
                <div>
                  <div className="font-medium text-white">Order #{order.order_id}</div>
                  <div className="text-sm text-gray-400">{order.customer_name}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-white">৳{order.total_amount}</div>
                  <div className="text-sm text-gray-400 capitalize">{order.status}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
