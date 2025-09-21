import TrackingDashboard from '@/components/admin/TrackingDashboard';

const AdminAnalytics = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Analytics & Tracking</h1>
        <p className="text-gray-400">Monitor website analytics and tracking performance</p>
      </div>
      
      <TrackingDashboard />
    </div>
  );
};

export default AdminAnalytics;
