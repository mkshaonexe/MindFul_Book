import CouponManagement from '@/components/admin/CouponManagement';

const AdminCoupons = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Coupon Management</h1>
        <p className="text-gray-400">Create and manage discount coupons for your customers</p>
      </div>
      
      <CouponManagement />
    </div>
  );
};

export default AdminCoupons;
