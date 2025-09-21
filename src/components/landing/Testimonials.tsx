import { Card, CardContent } from "@/components/ui/card";

const Testimonials = () => {
  const items = [
    {
      quote: "Super fast delivery! Paid with bKash in seconds.",
      name: "Rafi, Dhaka",
    },
    {
      quote: "Great prices and authentic books. Love the mobile checkout!",
      name: "Mitu, Chattogram",
    },
    {
      quote: "Ordered during a Facebook promo — smooth experience.",
      name: "Siam, Sylhet",
    },
  ];

  return (
    <section className="container mx-auto px-4 py-12">
      <h2 className="text-2xl font-semibold mb-6">What readers say</h2>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((t) => (
          <Card key={t.name} className="glass-card">
            <CardContent className="p-6">
              <p className="text-sm">“{t.quote}”</p>
              <div className="mt-3 text-xs text-muted-foreground">{t.name}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
