import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Menu, X, Phone, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';

const Header = ({ activeView, onNavigate, toggleCartOpen, selectedCategory }) => {
  const { cartItemsCount } = useCart();
  const { products, bestSellerCategories } = useCatalog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // desktop dropdown ka label
  const [openMobileMenu, setOpenMobileMenu] = useState(null); // mobile accordion ka label
  const navRef = useRef(null);

  // Header transparent rehta hai; page ka 5% scroll hone par white ho jata hai.
  useEffect(() => {
    const handleScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      setIsScrolled(progress > 0.05);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Dropdown ke bahar click ya Escape par menu band ho jata hai.
  useEffect(() => {
    if (!openMenu) return;

    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const navItems = [
    { label: 'Home', view: 'home' },
    {
      label: 'Shop',
      view: 'shop',
      category: 'all',
      // Har product yahan list hota hai; click par seedha uske detail page par.
      dropdown: [
        { label: 'View All Products', view: 'shop', category: 'all' },
        ...products.map((product) => ({
          label: product.name,
          image: product.image,
          product,
        })),
      ],
    },
    {
      label: 'Best Sellers',
      view: 'shop',
      category: bestSellerCategories[0].id,
      // Sirf best seller categories; click par unki product list Shop page par.
      dropdown: bestSellerCategories.map((category) => ({
        label: category.name,
        view: 'shop',
        category: category.id,
      })),
    },
    { label: 'FAQs', view: 'home', sectionId: 'faqs' },
    { label: 'Contact Us', view: 'home', sectionId: 'contact' },
  ];

  const handleNavClick = (item) => {
    onNavigate(item);
    setOpenMenu(null);
    setOpenMobileMenu(null);
    setMobileMenuOpen(false);
  };

  const handleLogoClick = () => {
    onNavigate({ view: 'home', category: 'all' });
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-md'
          : 'bg-transparent shadow-none'
      }`}
    >
      <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-25">
          
          {/* Logo */}
          <div 
            onClick={handleLogoClick}
            className="flex items-center space-x-2 cursor-pointer group"
          >
            <div className="w-21 h-21 rounded-full overflow-hidden bg flex items-center justify-center shadow-md">
              <img src="public/logo 15.png" alt="Co Nut & Co" className="w-full h-full object-cover" />
            </div>
            <span className="font-display font-extrabold text-2xl tracking-tight text-forest-green group-hover:text-forest-green transition-colors duration-200"></span>
          </div>

          {/* Desktop Navigation */}
          <nav ref={navRef} className="hidden md:flex space-x-8 text-sm font-medium">
            {navItems.map((item, idx) => {
              const isBestSellers = item.label === 'Best Sellers';
              const isActive = isBestSellers
                ? activeView === 'shop' &&
                  bestSellerCategories.some((c) => c.id === selectedCategory)
                : activeView === item.view &&
                  (item.view !== 'shop' ||
                    (item.category === 'all'
                      ? !selectedCategory || selectedCategory === 'all'
                      : selectedCategory === item.category));

              const isOpen = openMenu === item.label;

              return (
                <div
                  key={idx}
                  className="relative"
                  onMouseEnter={() => item.dropdown && setOpenMenu(item.label)}
                  onMouseLeave={() => item.dropdown && setOpenMenu(null)}
                >
                  <button
                    onClick={() =>
                      item.dropdown
                        ? setOpenMenu(isOpen ? null : item.label)
                        : handleNavClick(item)
                    }
                    aria-haspopup={item.dropdown ? 'true' : undefined}
                    aria-expanded={item.dropdown ? isOpen : undefined}
                    className={`flex items-center gap-1 py-2 px-1 border-b-2 text-base transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'border-forest-green text-brown-dark font-semibold'
                        : 'border-transparent text-slate-600 hover:text-warm-cream hover:border-forest-green-light'
                    }`}
                  >
                    {item.label}
                    {item.dropdown && (
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    )}
                  </button>

                  {/* Dropdown Panel */}
                  {item.dropdown && isOpen && (
                    <div className="absolute left-0 top-full pt-2 z-50 animate-fade-in">
                      <div className="w-72 max-h-96 overflow-y-auto bg-white rounded-2xl border border-slate-100 shadow-xl py-2">
                        {item.dropdown.map((entry, entryIdx) => (
                          <button
                            key={entryIdx}
                            onClick={() => handleNavClick(entry)}
                            className="w-full flex items-center gap-3 text-left px-4 py-2.5 text-sm text-warm-cream bg-white hover:bg-[#faf8f5] transition-colors cursor-pointer"
                          >
                            {entry.image && (
                              <img
                                src={entry.image}
                                alt={entry.label}
                                className="w-9 h-9 rounded-lg object-cover shrink-0 bg-slate-50"
                              />
                            )}
                            <span className="line-clamp-2 leading-tight font-medium">
                              {entry.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center space-x-4">
            
            {/* Call Button */}
            
            
            {/* WhatsApp Button */}
          <a href="https://wa.me/923009501556"
  target="_blank"
  rel="noopener noreferrer"
  className="hidden lg:flex items-center space-x-2 text-slate-600 hover:text-warm-cream text-sm font-semibold transition-colors duration-200"
>
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="currentColor"
    className="text-warm-cream"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
  </svg>
  <span></span>
</a>

            {/* Cart Icon */}
            <button
              onClick={toggleCartOpen}
              className="relative p-2.5 rounded-full  hover:bg-slate-100 text-slate-700 hover:text-warm-cream-light transition-all duration-200 cursor-pointer"
              aria-label="Open Cart"
            >
              <ShoppingBag size={24} />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-warm-cream-dark transform bg-warm-cream rounded-full shadow-md animate-fade-in">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md hover:bg-slate-100 text-slate-700 hover:text-forest-green cursor-pointer"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white py-4 px-4 space-y-3 shadow-inner animate-fade-in">
          {navItems.map((item, idx) => {
            const isOpen = openMobileMenu === item.label;

            return (
              <div key={idx}>
                <button
                  onClick={() =>
                    item.dropdown
                      ? setOpenMobileMenu(isOpen ? null : item.label)
                      : handleNavClick(item)
                  }
                  className="flex items-center justify-between w-full text-left py-2 px-3 rounded-md text-slate-700 hover:bg-slate-50 hover:text-forest-green font-medium transition-colors"
                >
                  <span>{item.label}</span>
                  {item.dropdown && (
                    <ChevronDown
                      size={18}
                      className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>

                {item.dropdown && isOpen && (
                  <div className="mt-1 ml-3 pl-3 border-l border-slate-200 max-h-72 overflow-y-auto space-y-1">
                    {item.dropdown.map((entry, entryIdx) => (
                      <button
                        key={entryIdx}
                        onClick={() => handleNavClick(entry)}
                        className="flex items-center gap-3 w-full text-left py-2 px-2 rounded-md text-sm text-slate-600 hover:bg-slate-50 hover:text-forest-green transition-colors"
                      >
                        {entry.image && (
                          <img
                            src={entry.image}
                            alt={entry.label}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 bg-slate-50"
                          />
                        )}
                        <span className="line-clamp-2 leading-tight">{entry.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <a 
            href= "tel:+923009501556" 
            className="flex items-center space-x-2 py-2 px-3 text-forest-green font-bold bg-[#faf8f5] rounded-md"
          >
            <Phone size={18} className="text-honey-gold" />
            <span>Call Us: 0300 9501556</span>
          </a>
        </div>
      )}
    </header>
  );
};

export default Header;
