import React, { useEffect, useState } from 'react';
import AnnouncementBar from './components/AnnouncementBar';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import Policies from './pages/Policies';
import { CartProvider } from './context/CartContext';
import { CatalogProvider } from './context/CatalogContext';

function App() {
  const [activeView, setActiveView] = useState('home'); // home, shop, product-detail, checkout
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState(null);
  const [activePolicy, setActivePolicy] = useState('privacy');

  const toggleCartOpen = () => setCartOpen(prev => !prev);
  const closeCart = () => setCartOpen(false);

  const navigateTo = ({ view = 'home', category, sectionId, product, policy } = {}) => {
    if (policy) setActivePolicy(policy);
    // Header dropdown se seedha product detail page par jane ke liye.
    if (product) {
      setSelectedProduct(product);
      setActiveView('product-detail');
      setPendingSection(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveView(view);
    setPendingSection(sectionId || null);

    if (view === 'shop') {
      setSelectedCategory(category ?? 'all');
    } else if (category) {
      setSelectedCategory(category);
    }

    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Wait until the requested view has rendered before locating a Home section.
  useEffect(() => {
    if (activeView !== 'home' || !pendingSection) return;

    const section = document.getElementById(pendingSection);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setPendingSection(null);
    }
  }, [activeView, pendingSection]);

  // Render view conditionally
  const renderView = () => {
    switch (activeView) {
      case 'home':
        return (
          <Home
            setActiveView={setActiveView}
            setSelectedCategory={setSelectedCategory}
            setSelectedProduct={setSelectedProduct}
          />
        );
      case 'shop':
        return (
          <Shop
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            setSelectedProduct={setSelectedProduct}
            setActiveView={setActiveView}
          />
        );
      case 'product-detail':
        return (
          <ProductDetail
            product={selectedProduct}
            setActiveView={setActiveView}
            setSelectedCategory={setSelectedCategory}
          />
        );
      case 'checkout':
        return <Checkout setActiveView={setActiveView} />;
      case 'policy':
        return <Policies policy={activePolicy} onNavigate={navigateTo} />;
      default:
        return (
          <Home
            setActiveView={setActiveView}
            setSelectedCategory={setSelectedCategory}
            setSelectedProduct={setSelectedProduct}
          />
        );
    }
  };

  return (
    <CatalogProvider>
    <CartProvider>
      <div className="flex flex-col min-h-screen page-bg font-sans antialiased text-slate-800">
        
        {/* Banner Alert bar */}
        <AnnouncementBar />

        {/* E-commerce Sticky Navigation */}
        <Header
          activeView={activeView}
          onNavigate={navigateTo}
          toggleCartOpen={toggleCartOpen}
          selectedCategory={selectedCategory}
        />

        {/* Shopping Cart Sliding Drawer */}
        <CartDrawer
          isOpen={cartOpen}
          onClose={closeCart}
          setActiveView={setActiveView}
        />

        {/* Main Content Area */}
        <main className="flex-grow">
          <div className="animate-fade-in">
            {renderView()}
          </div>
        </main>

        {/* Footer */}
        <Footer
          setActiveView={setActiveView}
          setSelectedCategory={setSelectedCategory}
          onNavigate={navigateTo}
        />

      </div>
    </CartProvider>
    </CatalogProvider>
  );
}


export default App;