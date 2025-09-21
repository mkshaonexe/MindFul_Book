import { useState } from 'react';
import { useBooks, useCreateBook, useUpdateBook, useDeleteBook } from '@/hooks/useBooks';
import { Book } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus } from 'lucide-react';

interface BookFormData {
  title: string;
  author: string;
  price: number;
  description: string;
  category: string;
  stock_quantity: number;
  image_url?: string;
  facebook_post_url?: string;
  discount_percentage?: number;
  discount_start_date?: string;
  discount_end_date?: string;
}

function toDateTimeLocalInput(value?: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 16);
}

const BookForm = ({ 
  book, 
  onSubmit, 
  onCancel, 
  isLoading 
}: { 
  book?: Book; 
  onSubmit: (data: BookFormData) => void; 
  onCancel: () => void; 
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState<BookFormData>({
    title: book?.title || '',
    author: book?.author || '',
    price: book?.price || 0,
    description: book?.description || '',
    category: book?.category || '',
    stock_quantity: book?.stock_quantity || 0,
    image_url: book?.image_url || '',
    facebook_post_url: (book as any)?.facebook_post_url || '',
    discount_percentage: book?.discount_percentage || 0,
    discount_start_date: toDateTimeLocalInput(book?.discount_start_date as any),
    discount_end_date: toDateTimeLocalInput(book?.discount_end_date as any),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Book Title</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>
        <div>
          <Label htmlFor="author">Author</Label>
          <Input
            id="author"
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="price">Price (৳)</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            required
          />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input
            id="stock"
            type="number"
            value={formData.stock_quantity}
            onChange={(e) => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="image_url">Image URL (optional)</Label>
        <Input
          id="image_url"
          value={formData.image_url}
          onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
          placeholder="https://example.com/book-cover.jpg"
        />
      </div>

      <div>
        <Label htmlFor="facebook_post_url">Facebook Post URL (optional)</Label>
        <Input
          id="facebook_post_url"
          value={formData.facebook_post_url}
          onChange={(e) => setFormData({ ...formData, facebook_post_url: e.target.value })}
          placeholder="https://www.facebook.com/yourpage/posts/123456"
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      {/* Discount Section */}
      <div className="border-t pt-4">
        <h4 className="text-lg font-medium mb-4">Discount Settings</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label htmlFor="discount_percentage">Discount Percentage (%)</Label>
            <Input
              id="discount_percentage"
              type="number"
              min="0"
              max="100"
              value={formData.discount_percentage}
              onChange={(e) => setFormData({ ...formData, discount_percentage: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label htmlFor="discount_start_date">Discount Start Date</Label>
            <Input
              id="discount_start_date"
              type="datetime-local"
              value={formData.discount_start_date || ''}
              onChange={(e) => setFormData({ ...formData, discount_start_date: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="discount_end_date">Discount End Date</Label>
            <Input
              id="discount_end_date"
              type="datetime-local"
              value={formData.discount_end_date || ''}
              onChange={(e) => setFormData({ ...formData, discount_end_date: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : book ? 'Update Book' : 'Create Book'}
        </Button>
      </div>
    </form>
  );
};

const BookManagement = () => {
  const { data: books, isLoading } = useBooks();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBook = useDeleteBook();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const handleCreateBook = async (data: BookFormData) => {
    try {
      const payload = {
        ...data,
        image_url: data.image_url?.trim() || undefined,
        facebook_post_url: data.facebook_post_url?.trim() || undefined,
        category: data.category?.trim() || undefined,
        description: data.description?.trim() || undefined,
        discount_start_date: data.discount_start_date
          ? new Date(data.discount_start_date).toISOString()
          : undefined,
        discount_end_date: data.discount_end_date
          ? new Date(data.discount_end_date).toISOString()
          : undefined,
      };
      await createBook.mutateAsync(payload as any);
      setIsCreateDialogOpen(false);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleUpdateBook = async (data: BookFormData) => {
    if (!editingBook) return;
    
    try {
      const updates = {
        ...data,
        image_url: data.image_url?.trim() || undefined,
        facebook_post_url: data.facebook_post_url?.trim() || undefined,
        category: data.category?.trim() || undefined,
        description: data.description?.trim() || undefined,
        discount_start_date: data.discount_start_date
          ? new Date(data.discount_start_date).toISOString()
          : undefined,
        discount_end_date: data.discount_end_date
          ? new Date(data.discount_end_date).toISOString()
          : undefined,
      };
      await updateBook.mutateAsync({ id: editingBook.id, updates });
      setEditingBook(null);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleDeleteBook = async (id: number) => {
    if (confirm('Are you sure you want to delete this book?')) {
      try {
        await deleteBook.mutateAsync(id);
      } catch (error) {
        // Error is handled by the hook
      }
    }
  };

  if (isLoading) {
    return <div>Loading books...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Book Management</CardTitle>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add New Book
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Book</DialogTitle>
              </DialogHeader>
              <BookForm
                onSubmit={handleCreateBook}
                onCancel={() => setIsCreateDialogOpen(false)}
                isLoading={createBook.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Facebook</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {books?.map((book) => (
              <TableRow key={book.id}>
                <TableCell className="font-medium">{book.title}</TableCell>
                <TableCell>{book.author}</TableCell>
                <TableCell>৳{book.price}</TableCell>
                <TableCell>{book.category}</TableCell>
                <TableCell>{book.stock_quantity}</TableCell>
                <TableCell>
                  {(book as any).facebook_post_url ? (
                    <a className="text-blue-600 underline" href={(book as any).facebook_post_url} target="_blank" rel="noreferrer">
                      View Post
                    </a>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {book.discount_percentage && book.discount_percentage > 0 ? (
                    <Badge variant="secondary">{book.discount_percentage}% OFF</Badge>
                  ) : (
                    <span className="text-gray-500">No discount</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Dialog open={editingBook?.id === book.id} onOpenChange={(open) => setEditingBook(open ? book : null)}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Book</DialogTitle>
                        </DialogHeader>
                        <BookForm
                          book={book}
                          onSubmit={handleUpdateBook}
                          onCancel={() => setEditingBook(null)}
                          isLoading={updateBook.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteBook(book.id)}
                      disabled={deleteBook.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default BookManagement; 