import React from 'react';
import { Mail, Phone, MapPin, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';

const Footer = ({ setActiveView, setSelectedCategory, onNavigate }) => {
  
  const handleCategoryClick = (category) => {
    setActiveView('shop');
    setSelectedCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    onNavigate({ view: 'home', sectionId: id });
  };

  const goHome = () => onNavigate({ view: 'home', category: 'all' });

  return (
    <footer className="bg-warm-cream text-forest-green border-t border-warm-cream">
      
      {/* Value Propositions */}
      <div className="bg-warm-cream py-8 px-4 border-b border-forest-green">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
          
          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-left">
            <div className="w-12 h-12 rounded-full bg-forest-green flex items-center justify-center text-honey-gold shadow-md">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Fast Nationwide Delivery</h4>
              <p className="text-xs text-forest-green/80">COD across Pakistan in 2-3 days</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-left">
            <div className="w-12 h-12 rounded-full bg-forest-green flex items-center justify-center text-honey-gold shadow-md">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-sm">100% Secure Checkout</h4>
              <p className="text-xs text-forest-green/80">Secure online & COD payment</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-left">
            <div className="w-12 h-12 rounded-full bg-forest-green flex items-center justify-center text-honey-gold shadow-md">
              <RefreshCw size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-sm">7-Day Easy Returns</h4>
              <p className="text-xs text-forest-green/80">100% money back guarantee</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-left">
            <div className="w-12 h-12 rounded-full bg-forest-green flex items-center justify-center text-honey-gold shadow-md">
              <Sparkles size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Organically Sourced</h4>
              <p className="text-xs text-forest-green/80">Directly from Chitral</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <div className="w-21 h-20 rounded-full bg-white flex items-center justify-center text-xl font-bold">
               <img src="public/logo 15.png"></img>
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight text-white"> 
              
            </span>
          </div>
          <p className="text-sm text-forest-green/85 leading-relaxed">
            Delivering premium quality Pakistan dry fruits & nuts to your doorstep.
          <p>Pure Natural Trusted</p>
          </p>
          
          <div className="flex space-x-4 pt-2">
            {/* Trust symbols */}
            <span className="text-xs bg-forest-green-light px-2.5 py-1 rounded text-brown font-bold">COD Available</span>
            <span className="text-xs bg-forest-green-light px-2.5 py-1 rounded text-brown font-bold">100% Natural</span>
          </div>
        </div>

        {/* Quick Links Column */}
        <div>
          <h3 className="text-Gold font-bold text-sm tracking-wider uppercase mb-4">Shop Collections</h3>
          <ul className="space-y-2 text-sm text-forest-green/80">
            <li><button onClick={() => handleCategoryClick('almonds')} className="hover:text-honey-gold transition-colors">Premium Almonds</button></li>
            <li><button onClick={() => handleCategoryClick('walnuts')} className="hover:text-honey-gold transition-colors">Gilgit Walnuts</button></li>
            
            <li><button onClick={() => handleCategoryClick('honey')} className="hover:text-honey-gold transition-colors">Pure Wild Honey</button></li>
            <li><button onClick={() => handleCategoryClick('berries')} className="hover:text-honey-gold transition-colors">Berries & Cherries</button></li>
          </ul>
        </div>

        {/* Support Column */}
        <div>
          <h3 className="text-Gold font-bold text-sm tracking-wider uppercase mb-4">Customer Care</h3>
          <ul className="space-y-2 text-sm text-forest-green/80">
            <li><button onClick={goHome} className="hover:text-honey-gold transition-colors">Home</button></li>
            <li><button onClick={() => scrollToSection('faqs')} className="hover:text-honey-gold transition-colors">FAQs</button></li>
            <li><button onClick={() => scrollToSection('about')} className="hover:text-honey-gold transition-colors">About Our Organic Sourcing</button></li>
            <li><button onClick={() => scrollToSection('contact')} className="hover:text-honey-gold transition-colors">Contact Support</button></li>
            <li><span className="text-warm-cream/50 cursor-not-allowed">Privacy Policy</span></li>
            <li><span className="text-warm-cream/50 cursor-not-allowed">Terms & Conditions</span></li>
          </ul>
        </div>

        {/* Contact Info Column */}
        <div>
          <h3 className="text-Gold font-bold text-sm tracking-wider uppercase mb-4">Get In Touch</h3>
          <ul className="space-y-3 text-sm text-forest-green/80">
            <li className="flex items-start space-x-2">
              <Phone size={18} className="text-honey-gold shrink-0 mt-0.5" />
              <div>
                <a href="tel:+923009501556" className="hover:text-honey-gold transition-colors font-semibold block">+92 300 9501556</a>
                <span className="text-xs text-forest-green-dark/60">(WhatsApp & Calls)</span>
              </div>
            </li>
            <li className="flex items-center space-x-2">
              <Mail size={18} className="text-forest-green shrink-0" />
              <a href="mailto:hello@co nut@co.pk" className="hover:text-honey-gold transition-colors">hello@co nut@co.pk</a>
            </li>
            <li className="flex items-start space-x-2">
              <MapPin size={18} className="text-honey-gold shrink-0 mt-0.5" />
              <span>Sourced from Chitral. Deliveries dispatched from Rawalpindi & Islamabad warehouses.</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Copyright */}
      <div className="bg-warm-cream/100 py-6 px-4 border-t border-forest-green/45 text-center text-xs text-forest-green/70">
        <p>© {new Date().getFullYear()} co nut@co. All rights reserved. Sourced organically from Chitral, Pakistan.</p>
      </div>

    </footer>
  );
};

export default Footer;
