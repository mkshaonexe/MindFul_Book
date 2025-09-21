import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';

export interface BookRequest {
  id: number;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  book_title: string;
  book_author?: string;
  additional_notes?: string;
  status: 'pending' | 'reviewed' | 'approved' | 'rejected' | 'fulfilled';
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BookRequestUpdate {
  status: BookRequest['status'];
  admin_notes?: string;
}

// Fetch all book requests
export const useBookRequests = () => {
  return useQuery({
    queryKey: ['book-requests'],
    queryFn: async (): Promise<BookRequest[]> => {
      const { data, error } = await supabase
        .from('book_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });
};

// Update book request status
export const useUpdateBookRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: BookRequestUpdate }) => {
      const { data, error } = await supabase
        .from('book_requests')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book-requests'] });
      toast({
        title: 'Success',
        description: 'Book request updated successfully',
      });
    },
    onError: (error) => {
      console.error('Error updating book request:', error);
      toast({
        title: 'Error',
        description: 'Failed to update book request',
        variant: 'destructive',
      });
    },
  });
};

// Delete book request
export const useDeleteBookRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase
        .from('book_requests')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book-requests'] });
      toast({
        title: 'Success',
        description: 'Book request deleted successfully',
      });
    },
    onError: (error) => {
      console.error('Error deleting book request:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete book request',
        variant: 'destructive',
      });
    },
  });
};
