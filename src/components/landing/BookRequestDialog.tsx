import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";

interface BookRequestDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const BookRequestDialog = ({ open, onOpenChange }: BookRequestDialogProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !phone.trim() || !bookTitle.trim()) {
      toast({ 
        title: "Please fill required fields", 
        description: "Name, phone, and book title are required",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('book_requests')
        .insert({
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_email: email.trim() || null,
          book_title: bookTitle.trim(),
          book_author: bookAuthor.trim() || null,
          additional_notes: additionalNotes.trim() || null,
        });

      if (error) throw error;

      toast({ 
        title: "Request Submitted!", 
        description: "We'll review your request and get back to you soon." 
      });

      // Reset form
      setName("");
      setPhone("");
      setEmail("");
      setBookTitle("");
      setBookAuthor("");
      setAdditionalNotes("");
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting book request:', error);
      toast({ 
        title: "Error", 
        description: "Failed to submit request. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a Book</DialogTitle>
          <DialogDescription>
            Can't find the book you're looking for? Let us know and we'll try to get it for you!
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="request-name">Name *</Label>
            <Input 
              id="request-name" 
              placeholder="Your full name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="request-phone">Phone *</Label>
            <Input 
              id="request-phone" 
              placeholder="01XXXXXXXXX" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="request-email">Email (optional)</Label>
            <Input 
              id="request-email" 
              type="email" 
              placeholder="you@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="request-book-title">Book Title *</Label>
            <Input 
              id="request-book-title" 
              placeholder="Enter the book title" 
              value={bookTitle} 
              onChange={(e) => setBookTitle(e.target.value)} 
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="request-book-author">Author (optional)</Label>
            <Input 
              id="request-book-author" 
              placeholder="Book author name" 
              value={bookAuthor} 
              onChange={(e) => setBookAuthor(e.target.value)} 
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="request-notes">Additional Notes (optional)</Label>
            <Textarea 
              id="request-notes" 
              placeholder="Any additional information about the book or your request..." 
              value={additionalNotes} 
              onChange={(e) => setAdditionalNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            variant="hero" 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookRequestDialog;
