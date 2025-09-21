import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db, Coupon } from '@/lib/supabase'
import { toast } from '@/hooks/use-toast'

export const useCoupons = () => {
  return useQuery<Coupon[]>({
    queryKey: ['coupons'],
    queryFn: db.getCoupons,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useCreateCoupon = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: db.createCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      toast({
        title: 'Coupon Created!',
        description: 'The new coupon has been added successfully.',
      })
    },
    onError: (error) => {
      console.error('Error creating coupon:', error)
      toast({
        title: 'Error',
        description: 'Failed to create coupon. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useUpdateCoupon = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Coupon> }) =>
      db.updateCoupon(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      toast({
        title: 'Coupon Updated!',
        description: 'The coupon has been updated successfully.',
      })
    },
    onError: (error) => {
      console.error('Error updating coupon:', error)
      toast({
        title: 'Error',
        description: 'Failed to update coupon. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useDeleteCoupon = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: db.deleteCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] })
      toast({
        title: 'Coupon Deleted!',
        description: 'The coupon has been deleted successfully.',
      })
    },
    onError: (error) => {
      console.error('Error deleting coupon:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete coupon. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useApplyCoupon = () => {
  return useMutation({
    mutationFn: ({ code, orderTotal }: { code: string; orderTotal: number }) =>
      db.applyCoupon(code, orderTotal),
    onError: (error) => {
      console.error('Error applying coupon:', error)
      toast({
        title: 'Error',
        description: 'Failed to apply coupon. Please try again.',
        variant: 'destructive',
      })
    },
  })
} 