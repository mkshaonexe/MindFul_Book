import { Mail, Phone, ShieldCheck } from "lucide-react";

const Footer = () => {
  return (
    <footer className="glass-footer border-t mt-12">
      <div className="container mx-auto px-4 py-10 grid gap-8 grid-cols-2 md:grid-cols-3">
        <div className="col-span-2 md:col-span-1">
          <div className="font-semibold mb-2">Mindful book</div>
          <p className="text-sm text-muted-foreground">Fast delivery across Bangladesh. Secure bKash checkout.</p>
        </div>
        <div>
          <div className="font-semibold mb-2">Support</div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4" /> 7-day return policy</li>
            <li className="flex items-center gap-2">
              <Phone className="size-4" />
              <a href="tel:01710459562" className="hover:underline">01710459562</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4" />
              <a href="mailto:mindfulbookcontact@gmail.com" className="hover:underline">mindfulbookcontact@gmail.com</a>
            </li>
          </ul>
        </div>
        <div className="justify-self-end md:justify-self-auto">
          <div className="font-semibold mb-2">Links</div>
          <ul className="space-y-2 text-sm">
            <li><a href="#top-books" className="story-link">Top picks</a></li>
            <li><a href="#faq" className="story-link">FAQs</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t text-xs text-muted-foreground py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <span>© {new Date().getFullYear()} Mindful book. All rights reserved.</span>
          <a href="#" className="story-link">Privacy</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
