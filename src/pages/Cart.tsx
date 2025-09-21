import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/useCart";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const { items, subtotal, setItemQuantity, removeItem, clear } = useCart();
  const navigate = useNavigate();

  return (
    <>
      <Header onRequestBook={() => navigate("/#request")} />
      <main className="container mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-6">Your Cart</h1>
        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground mb-6">Your cart is empty.</p>
            <Button onClick={() => navigate("/")}>Continue shopping</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 p-4 rounded-md border bg-card">
                  <img src={item.image} alt={item.title} className="w-20 h-28 object-cover rounded border" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.title}</div>
                    <div className="text-sm text-muted-foreground">৳ {item.price}</div>
                    <div className="mt-3 flex items-center gap-2">
                      <label className="text-sm">Qty</label>
                      <Input
                        type="number"
                        min={1}
                        max={99}
                        value={item.quantity}
                        onChange={(e) => setItemQuantity(item.id, Number(e.target.value))}
                        className="w-20"
                      />
                      <Button variant="ghost" onClick={() => removeItem(item.id)}>Remove</Button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Button variant="outline" onClick={clear}>Clear cart</Button>
                <Button variant="secondary" onClick={() => navigate("/")}>Add more</Button>
              </div>
            </div>
            <aside className="space-y-4">
              <div className="p-4 rounded-md border bg-card">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold">৳ {subtotal}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Shipping and taxes calculated at checkout.</p>
                <Button className="w-full mt-4" onClick={() => navigate("/checkout")}>Checkout</Button>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default CartPage;


