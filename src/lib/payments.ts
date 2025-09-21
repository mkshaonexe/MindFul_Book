import { supabase } from "./supabase";

export async function createBkashPayment(params: {
  orderId: number;
  amount: number;
  customerPhone?: string;
  callbackUrl: string;
}) {
  const { data, error } = await supabase.functions.invoke("bkash-create", {
    body: params,
  });
  if (error) throw error;
  return data as { paymentID: string; bkashURL?: string };
}

export async function executeBkashPayment(paymentID: string) {
  const { data, error } = await supabase.functions.invoke("bkash-execute", {
    body: { paymentID },
  });
  if (error) throw error;
  return data as any;
}



