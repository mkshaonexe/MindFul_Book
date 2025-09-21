import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const FAQ = () => {
  const faqData = [
    {
      question: "রিটার্ন পলিসি কি রকম?",
      answer: "আমাদের রিটার্ন পলিসি খুবই সহজ এবং গ্রাহক-বান্ধব। আপনি বইটি পাবার পর ৭ দিনের মধ্যে যদি কোন সমস্যা থাকে (যেমন: বই ছিঁড়ে গেছে, পৃষ্ঠা অনুপস্থিত, প্রিন্টিং ত্রুটি ইত্যাদি) তাহলে আপনি ফ্রি রিটার্ন করতে পারবেন। শুধু আমাদের কাস্টমার সার্ভিসে যোগাযোগ করুন এবং আমরা আপনার বইটি পরিবর্তন করে দিব।"
    },
    {
      question: "বইয়ের প্রিন্টিং কোয়ালিটি কেমন?",
      answer: "আমাদের বইগুলোর প্রিন্টিং কোয়ালিটি সর্বোচ্চ মানের। আমরা শুধুমাত্র প্রিমিয়াম কালি এবং উচ্চ-রেজোলিউশন প্রিন্টার ব্যবহার করি। প্রতিটি অক্ষর, ছবি এবং ডায়াগ্রাম স্পষ্ট এবং তীক্ষ্ণভাবে প্রিন্ট হয়। কালি ফেড হওয়ার কোন সম্ভাবনা নেই এবং দীর্ঘদিন ধরে বইটি সুন্দর থাকবে।"
    },
    {
      question: "বইয়ের বাইন্ডিং কোয়ালিটি কেমন?",
      answer: "আমাদের বইগুলোর বাইন্ডিং অত্যন্ত শক্তিশালী এবং টেকসই। আমরা শুধুমাত্র পেশাদার বাইন্ডিং মেশিন এবং উচ্চ-মানের গ্লু ব্যবহার করি। বইটি বারবার পড়লেও পাতা ছিঁড়ে যাওয়ার সম্ভাবনা নেই। হার্ডকভার বইগুলোর জন্য আমরা অতিরিক্ত শক্তিশালী বাইন্ডিং ব্যবহার করি যা দীর্ঘদিন ধরে টিকে থাকে।"
    },
    {
      question: "বইয়ের কাগজের কোয়ালিটি কেমন?",
      answer: "আমাদের বইগুলোর জন্য আমরা শুধুমাত্র উচ্চ-মানের, অ্যাসিড-ফ্রি কাগজ ব্যবহার করি। এই কাগজগুলো হলুদ হওয়া থেকে রক্ষা করে এবং দীর্ঘদিন ধরে সাদা থাকে। কাগজের ওজন এবং পুরুত্ব বইয়ের ধরনের উপর নির্ভর করে - সাধারণ বইয়ের জন্য ৭০ GSM এবং প্রিমিয়াম বইয়ের জন্য ৮০-১০০ GSM কাগজ ব্যবহার করি। প্রতিটি পৃষ্ঠা মসৃণ এবং পড়ার জন্য আরামদায়ক।"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onRequestBook={() => {}} />
      
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            সচরাচর জিজ্ঞাস্য প্রশ্ন ও উত্তর
          </h1>
          <p className="text-muted-foreground text-lg">
            আপনার প্রশ্নের উত্তর খুঁজুন
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-center">
              সাধারণ প্রশ্নসমূহ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqData.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left text-base font-medium hover:text-primary transition-colors">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-center">
              যোগাযোগ করুন
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">
              আপনার প্রশ্নের উত্তর না পেলে আমাদের সাথে যোগাযোগ করুন
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>📧 ইমেইল: support@mindfulbook.com</p>
              <p>📞 ফোন: +৮৮০ ১৭১২-৩৪৫৬৭৮</p>
              <p>🕒 সময়: সকাল ৯টা - সন্ধ্যা ৬টা (শুক্রবার বন্ধ)</p>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default FAQ;
