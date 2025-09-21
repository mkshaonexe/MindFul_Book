import BookRequestManagement from '@/components/admin/BookRequestManagement';

const AdminBookRequests = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Book Request Management</h1>
        <p className="text-gray-400">Review and manage customer book requests</p>
      </div>
      
      <BookRequestManagement />
    </div>
  );
};

export default AdminBookRequests;
