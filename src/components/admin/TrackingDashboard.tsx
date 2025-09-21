import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getTrackingStatus, TRACKING_CONFIG } from "@/config/tracking";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase, db } from "@/lib/supabase";

const TrackingDashboard = () => {
  const [trackingStatus, setTrackingStatus] = useState(getTrackingStatus());
  const [isLoading, setIsLoading] = useState(false);

  // Real analytics data from database
  const { data: realAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['real-analytics'],
    queryFn: async () => {
      const [ordersResult, booksResult, revenueResult] = await Promise.all([
        supabase.from('orders').select('count', { count: 'exact' }),
        supabase.from('books').select('id, title, author, view_count').order('view_count', { ascending: false }).limit(5),
        supabase.from('orders').select('total_amount, created_at, payment_status').eq('payment_status', 'paid'),
      ]);

      const totalOrders = ordersResult.count || 0;
      const totalRevenue = revenueResult.data?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;
      
      // Get recent orders for events
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('id, total_amount, created_at, customers(name)')
        .eq('payment_status', 'paid')
        .order('created_at', { ascending: false })
        .limit(5);

      const recentEvents = recentOrders?.map(order => ({
        type: 'Purchase',
        user: order.customers?.name || 'Anonymous',
        value: `৳${order.total_amount}`,
        time: new Date(order.created_at).toLocaleString()
      })) || [];

      return {
        pageViews: 0, // Will be 0 until visitor tracking is enabled
        uniqueVisitors: 0, // Will be 0 until visitor tracking is enabled
        conversions: totalOrders,
        revenue: totalRevenue,
        topPages: [], // Empty until visitor tracking is enabled
        topProducts: booksResult.data?.map(book => ({
          name: book.title,
          views: book.view_count || 0,
          addToCart: 0, // Not tracked yet
          purchases: 0, // Would need order_items join
        })) || [],
        recentEvents,
      };
    },
  });

  const handleRefreshTracking = () => {
    setTrackingStatus(getTrackingStatus());
  };

  const getStatusColor = (status: boolean) => {
    return status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getStatusText = (status: boolean) => {
    return status ? 'Active' : 'Inactive';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics & Tracking</h1>
          <p className="text-gray-400">Monitor website analytics and tracking performance</p>
        </div>
        <Button onClick={handleRefreshTracking} variant="outline">
          Refresh Status
        </Button>
      </div>

      {/* Tracking Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Meta Pixel</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className="bg-gray-100 text-gray-800">
              Disabled
            </Badge>
            <p className="text-xs text-gray-400 mt-1">Meta pixel tracking removed</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Google Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={getStatusColor(trackingStatus.googleAnalytics)}>
              {getStatusText(trackingStatus.googleAnalytics)}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Hotjar</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={getStatusColor(trackingStatus.hotjar)}>
              {getStatusText(trackingStatus.hotjar)}
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Clarity</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge className={getStatusColor(trackingStatus.clarity)}>
              {getStatusText(trackingStatus.clarity)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Page Views</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{realAnalytics?.pageViews.toLocaleString() || '0'}</div>
            <p className="text-xs text-gray-400">Visitor tracking disabled</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Unique Visitors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{realAnalytics?.uniqueVisitors.toLocaleString() || '0'}</div>
            <p className="text-xs text-gray-400">Visitor tracking disabled</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{realAnalytics?.conversions.toLocaleString() || '0'}</div>
            <p className="text-xs text-gray-400">Total orders (all time)</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">৳{realAnalytics?.revenue.toLocaleString() || '0'}</div>
            <p className="text-xs text-gray-400">Total revenue (all time)</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="pages" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pages">Top Pages</TabsTrigger>
          <TabsTrigger value="products">Top Products</TabsTrigger>
          <TabsTrigger value="events">Recent Events</TabsTrigger>
          <TabsTrigger value="audiences">Audience Segments</TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Top Performing Pages</CardTitle>
            </CardHeader>
            <CardContent>
              {realAnalytics?.topPages && realAnalytics.topPages.length > 0 ? (
                <div className="space-y-3">
                  {realAnalytics.topPages.map((page, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{page.name}</p>
                        <p className="text-sm text-muted-foreground">{page.views} views</p>
                      </div>
                      <Badge variant="secondary">{page.conversion} conversion</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-lg font-medium mb-2 text-white">No Page Analytics Available</p>
                  <p className="text-sm">Page view tracking is currently disabled.</p>
                  <p className="text-sm">Enable visitor tracking to see page analytics.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Top Performing Products</CardTitle>
            </CardHeader>
            <CardContent>
              {realAnalytics?.topProducts && realAnalytics.topProducts.length > 0 ? (
                <div className="space-y-3">
                  {realAnalytics.topProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {product.views} views • {product.addToCart} cart • {product.purchases} sold
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {product.views > 0 ? ((product.purchases / product.views) * 100).toFixed(1) : '0'}% conversion
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-lg font-medium mb-2 text-white">No Product Analytics Available</p>
                  <p className="text-sm">Product view tracking is currently disabled.</p>
                  <p className="text-sm">Enable tracking to see product performance.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Recent Tracking Events</CardTitle>
            </CardHeader>
            <CardContent>
              {realAnalytics?.recentEvents && realAnalytics.recentEvents.length > 0 ? (
                <div className="space-y-3">
                  {realAnalytics.recentEvents.map((event, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{event.type}</p>
                        <p className="text-sm text-muted-foreground">{event.user}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{event.value}</p>
                        <p className="text-xs text-muted-foreground">{event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-lg font-medium mb-2 text-white">No Recent Events</p>
                  <p className="text-sm">No purchase events found.</p>
                  <p className="text-sm">Recent customer purchases will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audiences" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Retargeting Audiences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(TRACKING_CONFIG.AUDIENCE_SEGMENTS).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                      <p className="text-sm text-muted-foreground">Event-based audience</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">View</Button>
                      <Button size="sm" variant="outline">Edit</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Configuration Info */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Tracking Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2 text-white">Meta Pixel ID</h4>
              <code className="bg-gray-700 px-2 py-1 rounded text-sm text-gray-300">
                Disabled - Meta pixel tracking removed
              </code>
            </div>
            
            <div>
              <h4 className="font-medium mb-2 text-white">Enabled Features</h4>
              <div className="flex flex-wrap gap-2">
                {TRACKING_CONFIG.TRACK_PAGE_VIEWS && <Badge variant="secondary">Page Views</Badge>}
                {TRACKING_CONFIG.TRACK_PRODUCT_VIEWS && <Badge variant="secondary">Product Views</Badge>}
                {TRACKING_CONFIG.TRACK_CART_ACTIONS && <Badge variant="secondary">Cart Actions</Badge>}
                {TRACKING_CONFIG.TRACK_PURCHASES && <Badge variant="secondary">Purchases</Badge>}
                {TRACKING_CONFIG.TRACK_LEADS && <Badge variant="secondary">Lead Generation</Badge>}
                {TRACKING_CONFIG.TRACK_SEARCHES && <Badge variant="secondary">Search</Badge>}
                {TRACKING_CONFIG.TRACK_ENGAGEMENT && <Badge variant="secondary">Engagement</Badge>}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2 text-white">Privacy Settings</h4>
              <div className="flex flex-wrap gap-2">
                {TRACKING_CONFIG.RESPECT_DNT && <Badge variant="outline">Respect DNT</Badge>}
                {TRACKING_CONFIG.ANONYMOUS_IP && <Badge variant="outline">Anonymous IP</Badge>}
                {TRACKING_CONFIG.CONSENT_REQUIRED && <Badge variant="outline">Consent Required</Badge>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TrackingDashboard;
