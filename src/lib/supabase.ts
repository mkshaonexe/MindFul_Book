import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validate environment variables
if (!supabaseUrl) {
  throw new Error('VITE_SUPABASE_URL is required. Please check your .env file.')
}
if (!supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_ANON_KEY is required. Please check your .env file.')
}

// Supabase client for authentication and database operations
// Admin routes: /admin (protected by RequireAdmin component)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Book {
  id: number
  title: string
  author: string
  price: number
  image_url?: string
  facebook_post_url?: string
  description?: string
  category?: string
  stock_quantity?: number
  discount_percentage?: number
  discount_start_date?: string
  discount_end_date?: string
  created_at: string
  updated_at: string
}

export interface Customer {
  id: number
  name: string
  phone: string
  email?: string
  created_at: string
  updated_at: string
}

export interface Order {
  id: number
  customer_id: number
  total_amount: number
  original_amount?: number
  discount_amount?: number
  coupon_id?: number
  coupon_code?: string
  status: 'pending' | 'confirmed' | 'processing' | 'purchased' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled'
  payment_status: 'pending' | 'paid' | 'failed'
  payment_method?: string
  shipping_address?: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  book_id: number
  quantity: number
  unit_price: number
  created_at: string
}

export interface Coupon {
  id: number
  code: string
  description?: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  minimum_order_amount?: number
  usage_limit?: number
  used_count: number
  is_active: boolean
  test_mode?: boolean
  expires_at?: string
  created_at: string
  updated_at: string
}

export interface OrderTracking {
  id: number
  order_id: number
  status: string
  message?: string
  location?: string
  created_at: string
}

// Database service functions
export const db = {
  // Books
  async getBooks() {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data as Book[]
  },

  async getBook(id: number) {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data as Book
  },

  async createBook(book: Omit<Book, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('books')
      .insert(book)
      .select()
      .single()
    
    if (error) throw error
    return data as Book
  },

  async updateBook(id: number, updates: Partial<Book>) {
    const { data, error } = await supabase
      .from('books')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data as Book
  },

  async deleteBook(id: number) {
    const { error } = await supabase
      .from('books')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  },

  // Customers
  async createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single()
    
    if (error) throw error
    return data as Customer
  },

  async getCustomerByPhone(phone: string) {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('phone', phone)
      .maybeSingle()
    
    if (error) throw error
    return data as Customer | null
  },

  // Orders
  async createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('orders')
      .insert(order)
      .select()
      .single()
    
    if (error) throw error
    return data as Order
  },

  async createOrderItem(orderItem: Omit<OrderItem, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('order_items')
      .insert(orderItem)
      .select()
      .single()
    
    if (error) throw error
    return data as OrderItem
  },

  async getOrdersByCustomer(customerId: number) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          books (*)
        )
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Admin functions for orders
  async getAllOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customers(*),
        order_items (
          *,
          books (*)
        )
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async getOrderDetails() {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        total_amount,
        original_amount,
        discount_amount,
        status,
        payment_status,
        payment_method,
        shipping_address,
        created_at,
        coupon_code,
        customers(name, phone, email),
        order_items(
          quantity,
          unit_price,
          books(title, author, discount_percentage)
        ),
        coupons(code, description, discount_type, discount_value)
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    // Transform data to match expected format and handle multiple items per order
    const transformedData: any[] = []
    
    data?.forEach(order => {
      // If there are no order items, create a basic entry
      if (!order.order_items || order.order_items.length === 0) {
        transformedData.push({
          order_id: order.id,
          total_amount: order.total_amount,
          original_amount: order.original_amount,
          discount_amount: order.discount_amount,
          status: order.status,
          payment_status: order.payment_status,
          payment_method: order.payment_method,
          shipping_address: order.shipping_address,
          order_date: order.created_at,
          customer_name: (order.customers as any)?.name || 'Unknown',
          customer_phone: (order.customers as any)?.phone || 'Unknown',
          customer_email: (order.customers as any)?.email || null,
          quantity: 0,
          unit_price: 0,
          book_title: 'No items',
          book_author: '',
          book_discount: 0,
          coupon_code: order.coupon_code,
          coupon_description: (order.coupons as any)?.description,
          coupon_type: (order.coupons as any)?.discount_type,
          coupon_value: (order.coupons as any)?.discount_value,
        })
      } else {
        // Create an entry for each order item
        order.order_items.forEach((item: any) => {
          transformedData.push({
            order_id: order.id,
            total_amount: order.total_amount,
            original_amount: order.original_amount,
            discount_amount: order.discount_amount,
            status: order.status,
            payment_status: order.payment_status,
            payment_method: order.payment_method,
            shipping_address: order.shipping_address,
            order_date: order.created_at,
            customer_name: (order.customers as any)?.name || 'Unknown',
            customer_phone: (order.customers as any)?.phone || 'Unknown',
            customer_email: (order.customers as any)?.email || null,
            quantity: item.quantity,
            unit_price: item.unit_price,
            book_title: item.books?.title || 'Unknown book',
            book_author: item.books?.author || 'Unknown author',
            book_discount: item.books?.discount_percentage || 0,
            coupon_code: order.coupon_code,
            coupon_description: (order.coupons as any)?.description,
            coupon_type: (order.coupons as any)?.discount_type,
            coupon_value: (order.coupons as any)?.discount_value,
          })
        })
      }
    })
    
    return transformedData
  },

  // Coupons
  async getCoupons() {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data as Coupon[]
  },

  async createCoupon(coupon: Omit<Coupon, 'id' | 'created_at' | 'updated_at' | 'used_count'>) {
    const { data, error } = await supabase
      .from('coupons')
      .insert(coupon)
      .select()
      .single()
    
    if (error) throw error
    return data as Coupon
  },

  async updateCoupon(id: number, updates: Partial<Coupon>) {
    const { data, error } = await supabase
      .from('coupons')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data as Coupon
  },

  async deleteCoupon(id: number) {
    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', id)
    
    if (error) throw error
    return true
  },

  async applyCoupon(code: string, orderTotal: number) {
    const { data, error } = await supabase
      .rpc('apply_coupon', { 
        coupon_code_input: code, 
        order_total: orderTotal 
      })
    
    if (error) throw error
    return data
  },

  // Visitor tracking
  async recordVisitor(visitorData: {
    visitorId: string;
    ipAddress?: string;
    userAgent?: string;
    country?: string;
    city?: string;
    deviceType?: string;
    browser?: string;
    referrer?: string;
  }) {
    const { data, error } = await supabase
      .rpc('record_visitor', {
        visitor_id_input: visitorData.visitorId,
        ip_address_input: visitorData.ipAddress || null,
        user_agent_input: visitorData.userAgent || null,
        country_input: visitorData.country || null,
        city_input: visitorData.city || null,
        device_type_input: visitorData.deviceType || null,
        browser_input: visitorData.browser || null,
        referrer_input: visitorData.referrer || null,
      })
    
    if (error) throw error
    return data
  },

  async recordPageVisit(visitData: {
    visitorId: string;
    pagePath: string;
    pageTitle?: string;
    sessionId?: string;
  }) {
    const { data, error } = await supabase
      .rpc('record_page_visit', {
        visitor_id_input: visitData.visitorId,
        page_path_input: visitData.pagePath,
        page_title_input: visitData.pageTitle || null,
        session_id_input: visitData.sessionId || null,
      })
    
    if (error) throw error
    return data
  },

  async getVisitorStats() {
    const { data, error } = await supabase
      .rpc('get_visitor_stats')
    
    if (error) throw error
    return data
  },

  // Order Tracking
  async addOrderTracking(tracking: Omit<OrderTracking, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('order_tracking')
      .insert(tracking)
      .select()
      .single()
    
    if (error) throw error
    return data as OrderTracking
  },

  async getOrderTracking(orderId: number) {
    const { data, error } = await supabase
      .from('order_tracking')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true })
    
    if (error) throw error
    return data as OrderTracking[]
  },

  async updateOrderStatus(orderId: number, status: string, message?: string, location?: string) {
    // First update the order status
    const { error: orderError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (orderError) throw orderError

    // Then add tracking entry
    const { data, error } = await supabase
      .from('order_tracking')
      .insert({
        order_id: orderId,
        status,
        message,
        location
      })
      .select()
      .single()
    
    if (error) throw error
    return data as OrderTracking
  },

  // Enhanced order creation with discount support
  async createOrderWithDiscount(orderData: any) {
    const { data, error } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single()
    
    if (error) throw error

    // Update coupon usage count if coupon was used
    if (orderData.coupon_id) {
      await supabase
        .rpc('increment_coupon_usage', { coupon_id: orderData.coupon_id })
    }

    return data as Order
  }
} 