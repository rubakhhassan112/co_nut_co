import React from 'react';
import { Wheat, HandCoins, Truck, ShieldCheck } from 'lucide-react';

const iconClass = 'w-[18px] h-[18px] shrink-0 text-[#F0801F]';

const AnnouncementBar = () => {
  return (
    <div className="bg-warm-cream text-Gold py-2 px-4 text-sm font-medium border-b border-warm-cream-light relative overflow-hidden z-50">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center space-y-5 sm:space-y-0 text-center">
        <div className="flex items-center space-x-12 text-xs md:text-sm">
          <span className="inline-flex items-center gap-2">
            <Truck className={iconClass} strokeWidth={1.75} />
            Pakistan-wide shipping
          </span>
          <span className="hidden md:inline text-honey-gold"></span>
          <span className="hidden md:inline-flex items-center gap-2">
            <HandCoins className={iconClass} strokeWidth={1.75} />
            Cash on Delivery
          </span>
          <span className="hidden md:inline text-honey-gold"></span>
          <span className="hidden lg:inline-flex items-center gap-2">
            <Wheat className={iconClass} strokeWidth={1.75} />
            Fresh stock
          </span>
          <span className="hidden md:inline text-honey-gold"></span>
          <span className="hidden lg:inline-flex items-center gap-2">
            <ShieldCheck className={iconClass} strokeWidth={1.75} />
            Secure Checkout
          </span>
        </div>
        <div className="flex items-center space-x-2 text-xs md:text-sm">
          <span className="text-honey-gold font-bold animate-pulse"> </span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
