import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Menu, X, Phone, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { digitsOnly } from '../utils/siteSettings';

const Header = ({ activeView, onNavigate, toggleCartOpen, selectedCategory }) => {
  const { cartItemsCount } = useCart();
  const { products, bestSellerCategories, settings } = useCatalog();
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
              <img src="/logo 15.png" alt="Co Nut & Co" className="w-full h-full object-cover" />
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
            href={`tel:+${digitsOnly(settings.phone)}`}
            className="flex items-center space-x-2 py-2 px-3 text-forest-green font-bold bg-[#faf8f5] rounded-md"
          >
            <Phone size={18} className="text-honey-gold" />
            <span>Call Us: {settings.phone}</span>
          </a>
        </div>
      )}
    </header>
  );
};

export default Header;
