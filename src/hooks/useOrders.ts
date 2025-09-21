import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { db, Customer, Order, OrderItem } from '@/lib/supabase'
import { createBkashPayment } from '@/lib/payments'
import { toast } from '@/hooks/use-toast'

interface CreateOrderData {
  customerInfo: {
    name: string
    phone: string
    email?: string
  }
  items: {
    bookId: number
    quantity: number
    unitPrice: number
  }[]
  totalAmount: number
  paymentMethod?: string
  shippingAddress?: string
}

export const useCreateOrder = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (orderData: CreateOrderData) => {
      // Step 1: Create or get customer
      let customer = await db.getCustomerByPhone(orderData.customerInfo.phone)
      
      if (!customer) {
        customer = await db.createCustomer(orderData.customerInfo)
      }

      // Step 2: Create order
      const order = await db.createOrder({
        customer_id: customer.id,
        total_amount: orderData.totalAmount,
        status: 'pending',
        payment_status: 'pending',
        payment_method: orderData.paymentMethod,
        shipping_address: orderData.shippingAddress,
      })

      // Step 3: Create order items
      const orderItems = await Promise.all(
        orderData.items.map(item =>
          db.createOrderItem({
            order_id: order.id,
            book_id: item.bookId,
            quantity: item.quantity,
            unit_price: item.unitPrice,
          })
        )
      )

      // Initiate bKash payment and return checkout URL
      const callbackUrl = `${window.location.origin}/payment/callback`
      const payment = await createBkashPayment({
        orderId: order.id,
        amount: orderData.totalAmount,
        customerPhone: orderData.customerInfo.phone,
        callbackUrl,
      })

      return { order, customer, orderItems, payment }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast({
        title: 'Order Created Successfully!',
        description: `Order #${data.order.id} created. Redirecting to bKash...`,
      })

      const redirectUrl = (data as any)?.payment?.bkashURL
      if (redirectUrl) {
        window.location.href = redirectUrl
      }
    },
    onError: (error) => {
      console.error('Error creating order:', error)
      toast({
        title: 'Order Failed',
        description: 'Something went wrong while placing your order. Please try again.',
        variant: 'destructive',
      })
    },
  })
}

export const useOrdersByCustomer = (customerId: number) => {
  return useQuery({
    queryKey: ['orders', 'customer', customerId],
    queryFn: () => db.getOrdersByCustomer(customerId),
    enabled: !!customerId,
  })
}

export const useAllOrders = () => {
  return useQuery({
    queryKey: ['orders', 'all'],
    queryFn: db.getAllOrders,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export const useOrderDetails = () => {
  return useQuery({
    queryKey: ['orders', 'details'],
    queryFn: db.getOrderDetails,
    staleTime: 1 * 60 * 1000, // 1 minute
  })
} 