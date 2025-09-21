import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface SimpleRevenueChartProps {
  salesData: Array<{ date: string; revenue: number }>;
  isLoading: boolean;
  error: any;
  fromDate: string;
  toDate: string;
  totalOrders: number;
  totalRevenue: number;
}

const SimpleRevenueChart = ({ 
  salesData, 
  isLoading, 
  error, 
  fromDate, 
  toDate, 
  totalOrders, 
  totalRevenue 
}: SimpleRevenueChartProps) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-4"></div>
          <div className="text-lg font-medium">Loading Revenue Data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-red-400">
          <div className="text-lg font-medium mb-2">Error Loading Data</div>
          <div className="text-sm">Failed to load revenue data</div>
          <div className="text-xs mt-2 text-gray-500">
            {error.message}
          </div>
        </div>
      </div>
    );
  }

  // Check if we have meaningful data (not just zeros)
  const hasRevenueData = salesData.some(d => d.revenue > 0);

  if (!hasRevenueData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400">
          <div className="text-lg font-medium mb-2">No Revenue Data Available</div>
          <div className="text-sm mb-4">No paid orders found in the selected date range</div>
          <div className="bg-gray-700 rounded-lg p-4 text-left text-xs space-y-2 max-w-md">
            <div><strong>Date Range:</strong> {fromDate} → {toDate}</div>
            <div><strong>Total Orders Found:</strong> {totalOrders}</div>
            <div><strong>Total Revenue:</strong> ৳{totalRevenue.toFixed(2)}</div>
            <div><strong>Chart Data Points:</strong> {salesData.length}</div>
            <div><strong>Sample Data:</strong> {JSON.stringify(salesData.slice(0, 3))}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={salesData} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#E11D48" stopOpacity={0.4}/>
            <stop offset="95%" stopColor="#E11D48" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} stroke="#374151" />
        <XAxis dataKey="date" tickMargin={6} stroke="#9CA3AF" />
        <YAxis tickFormatter={(v) => `৳${v}`} width={60} stroke="#9CA3AF" />
        <Tooltip 
          formatter={(v: number) => `৳${v.toFixed(2)}`} 
          labelFormatter={(l) => `Day ${l}`}
          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
        />
        <Area type="monotone" dataKey="revenue" stroke="#E11D48" fillOpacity={1} fill="url(#rev)" />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default SimpleRevenueChart;
