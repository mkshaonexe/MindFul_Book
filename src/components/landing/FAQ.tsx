import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ = () => {
  const items = [
    {
      q: "রিটার্ন পলিসি কি রকম?",
      a: "যদি কোনো বইয়ে ড্যামেজ থাকে অথবা প্রিন্টিং এ কোনো প্রব্লেম থাকে তাহলে আমরা সম্পূর্ণ নিজ দায়িত্বে আপনার বইটি চেঞ্জ করে দিবো। এক্ষেত্রে আপনাদের কোনো প্রকার চার্জ দিতে হবে না, সম্পূর্ণ বিনামূল্যে আমরা বই চেঞ্জ করে দিব। সময়কাল ৩ থেকে ৪ দিন",
    },
    {
      q: "বইয়ের প্রিন্টিং কোয়ালিটি কেমন?",
      a: "বইয়ের প্রিন্টিং কোয়ালিটি খুবই চমৎকার, আমাদের বইয়ে আপনি কোনো প্রিন্ট মিসিং পাবেন না খুবই যত্ন সহকারে প্রিন্ট করা হয়েছে",
    },
    {
      q: "বইয়ের বাইন্ডিং কোয়ালিটি কেমন?",
      a: "প্রত্যেকটি বইয়ে মজবুত Glue Binding করা হয়েছে, ছিড়ে যাবার কোনো সম্ভাবনা নেই নিশ্চিন্তে পড়তে পারবেন",
    },
    {
      q: "বইয়ের কাগজের কোয়ালিটি কেমন?",
      a: "আমরা উন্নতমানের প্রিমিয়াম কোয়ালিটির Offset পেপারে বইগুলো প্রিন্ট করি, Off-White কালারের পেজ, Eye Friendly পেপার তাই দীর্ঘক্ষণ ধরে পড়তে পারবেন কোনো সমস্যা হবে না",
    },
  ];

  return (
    <section className="container mx-auto px-4 py-12" aria-labelledby="faq">
      <h2 id="faq" className="text-2xl font-semibold mb-6">সচরাচর জিজ্ঞাস্য প্রশ্ন ও উত্তর</h2>
      <Accordion type="single" collapsible className="w-full">
        {items.map((it, idx) => (
          <AccordionItem key={idx} value={`item-${idx}`}>
            <AccordionTrigger>{it.q}</AccordionTrigger>
            <AccordionContent>{it.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
};

export default FAQ;
