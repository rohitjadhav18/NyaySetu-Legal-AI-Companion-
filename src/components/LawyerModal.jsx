import { LawyerAvatar } from '@/components/LawyerAvatar';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
  } from "@/components/ui/dialog";
  import { Button } from "@/components/ui/button";
  import { Briefcase, MapPin, Star, IndianRupee, Clock, Phone, ShieldCheck } from "lucide-react";
  
  export function LawyerModal({ lawyer, isOpen, onClose }) {
    if (!lawyer) return null;
  
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-[450px] max-h-[90dvh] p-0 overflow-y-auto rounded-xl border-none shadow-2xl bg-white">
          
          {/* 1. Header Background - Keeps the top clean */}
          <div className="h-28 bg-neutral-900 w-full relative">
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-900/40 to-transparent" />
          </div>
  
          {/* 2. Content Container - Added padding and specific spacing to stop overlaps */}
          <div className="px-8 pb-10 relative">
            
            {/* Avatar - Positioned to pop out without blocking text */}
            <div className="relative -mt-12 mb-6 inline-block">
              <LawyerAvatar key={lawyer._id} lawyer={lawyer} className="h-24 w-24 shrink-0 border-4 border-white text-2xl" />
              <div className="absolute bottom-1 right-1 bg-neutral-600 p-1.5 rounded-full border-2 border-white shadow-sm">
                <ShieldCheck className="h-3 w-3 text-white" />
              </div>
            </div>
  
            <DialogDescription className="sr-only">Lawyer profile and contact options</DialogDescription>
            {/* 3. Text Section - Clear hierarchy */}
            <div className="mb-6">
              <DialogTitle className="text-3xl font-bold text-neutral-900 leading-tight mb-1">
                {lawyer.name}
              </DialogTitle>
              <div className="flex items-center gap-2 text-neutral-600 font-bold text-xs uppercase tracking-widest">
                <Briefcase className="h-3.5 w-3.5" />
                {lawyer.specialty} Specialist
              </div>
            </div>
  
            {/* 4. Bio Quote Box - Fixed the overlap from your screenshot */}
            <div className="bg-neutral-50 border-l-4 border-neutral-500 p-4 rounded-xl mb-6">
              <p className="text-neutral-600 text-sm leading-relaxed italic">
                {lawyer.about || `Legal services in ${lawyer.location}. Contact this office for details.`}
              </p>
            </div>
  
            {/* 5. Details Grid - Clean icons and spacing */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 py-5 border-t border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-neutral-100 rounded-lg"><Clock className="h-4 w-4 text-neutral-500" /></div>
                <div>
                  <p className="text-[11px] font-bold text-neutral-500 uppercase">Experience</p>
                  <p className="text-sm font-bold text-neutral-800">{typeof lawyer.experience === "number" ? `${lawyer.experience}y+` : "Contact office"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-neutral-100 rounded-lg"><MapPin className="h-4 w-4 text-neutral-500" /></div>
                <div>
                  <p className="text-[11px] font-bold text-neutral-500 uppercase">Location</p>
                  <p className="text-sm font-bold text-neutral-800">{lawyer.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-neutral-50 rounded-lg"><Star className="h-4 w-4 text-neutral-500 fill-neutral-500" /></div>
                <div>
                  <p className="text-[11px] font-bold text-neutral-500 uppercase">Rating</p>
                  <p className="text-sm font-bold text-neutral-800">{lawyer.rating}/5.0</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-neutral-50 rounded-lg"><IndianRupee className="h-4 w-4 text-neutral-600" /></div>
                <div>
                  <p className="text-[11px] font-bold text-neutral-500 uppercase">Consultation</p>
                  <p className="text-sm font-bold text-neutral-800">{typeof lawyer.fees === "number" ? `₹${lawyer.fees}` : lawyer.fees}</p>
                </div>
              </div>
            </div>
  
            {/* 6. Action Buttons */}
            <div className="mt-8 flex gap-3">
              <Button asChild className="flex-1 rounded-xl py-7 bg-neutral-900 hover:bg-neutral-900 font-bold text-md">
                <a href={lawyer.website || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lawyer.name} lawyer ${lawyer.location}`)}`} target="_blank" rel="noopener noreferrer">Find contact details</a>
              </Button>
            </div>
            <p className="mt-3 text-xs text-neutral-500">Arrange consultations directly with the lawyer.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }