import OrdersTable from '@/components/admin/OrdersTable';

const AdminOrders = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Order Management</h1>
        <p className="text-gray-400">View and manage all orders from your customers</p>
      </div>
      
      <OrdersTable />
    </div>
  );
};

export default AdminOrders;
