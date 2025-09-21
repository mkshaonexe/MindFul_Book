import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db, Book } from '@/lib/supabase'
import { toast } from '@/hooks/use-toast'

export const useBooks = () => {
  return useQuery<Book[]>({
    queryKey: ['books'],
    queryFn: db.getBooks,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useBook = (id: number) => {
  return useQuery<Book>({
    queryKey: ['book', id],
    queryFn: () => db.getBook(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

export const useCreateBook = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: db.createBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
      toast({
        title: 'Book Created!',
        description: 'The new book has been added successfully.',
      })
    },
    onError: (error) => {
      console.error('Error creating book:', error)
      toast({
        title: 'Error',
        description: 'Failed to create book. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useUpdateBook = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Book> }) =>
      db.updateBook(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
      toast({
        title: 'Book Updated!',
        description: 'The book has been updated successfully.',
      })
    },
    onError: (error) => {
      console.error('Error updating book:', error)
      toast({
        title: 'Error',
        description: 'Failed to update book. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useDeleteBook = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: db.deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] })
      toast({
        title: 'Book Deleted!',
        description: 'The book has been deleted successfully.',
      })
    },
    onError: (error) => {
      console.error('Error deleting book:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete book. Please try again.',
        variant: 'destructive',
      })
    },
  })
} 