import BookManagement from '@/components/admin/BookManagement';

const AdminBooks = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Book Management</h1>
        <p className="text-gray-400">Add, edit, and manage your book inventory</p>
      </div>
      
      <BookManagement />
    </div>
  );
};

export default AdminBooks;
