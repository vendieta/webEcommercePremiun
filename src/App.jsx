import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ShoppingBag, X, MessageCircle, Check, RefreshCw,
  Sparkles, ArrowRight, ChevronLeft, ChevronRight, Trash2
} from 'lucide-react';
import productsData from './data/products.json';
import './index.css';

const WHATSAPP_NUMBER = "593963102238";

const formatWhatsAppMessage = (items) => {
  let text = "¡Hola! Me gustaría comprar los siguientes productos:\n\n";
  let total = 0;
  items.forEach(item => {
    text += `• ${item.quantity}x ${item.product.name} _(Talla: ${item.size})_ — $${item.product.price * item.quantity}\n`;
    total += item.product.price * item.quantity;
  });
  text += `\n*Total: $${total}*\n\nPor favor, confirmarme la disponibilidad. ¡Gracias!`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
};

const getCategory = (name) => {
  const n = name.toUpperCase();
  if (n.includes('HOODIE') || n.includes('SUDADERA')) return 'HOODIE';
  if (n.includes('CAMISA') && !n.includes('CAMISETA')) return 'CAMISA';
  if (n.includes('OVERSIZE')) return 'OVERSIZE';
  if (n.includes('BOXY')) return 'BOXY FIT';
  if (n.includes('REGULAR')) return 'REGULAR';
  if (n.includes('ZIP')) return 'ZIP';
  return 'PRENDA';
};

const MARQUEE_ITEMS = [
  'ENVÍO A TODO ECUADOR',
  'PRENDAS EXCLUSIVAS',
  'CALIDAD PREMIUM',
  'STREETWEAR AUTÉNTICO',
  'DISEÑO URBANO',
  'NUEVA COLECCIÓN',
  'BOXY FIT & OVERSIZE',
  'COMPRA SEGURA',
];

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [modalImageIdx, setModalImageIdx] = useState(0);
  const [flippedProducts, setFlippedProducts] = useState({});
  const [activeFilter, setActiveFilter] = useState('TODOS');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const categories = ['TODOS', 'HOODIES', 'BOXY FIT', 'OVERSIZE', 'REGULAR FIT', 'CAMISAS', 'ZIP'];

  // Navbar scroll effect
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Prevent body scroll on modal/cart
  useEffect(() => {
    if (selectedProduct || isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [selectedProduct, isCartOpen]);

  const filteredProducts = useMemo(() => {
    return productsData.filter(product => {
      if (activeFilter === 'TODOS') return true;
      const nameUpper = product.name.toUpperCase();
      if (activeFilter === 'CAMISAS') return nameUpper.includes('CAMISA') && !nameUpper.includes('CAMISETA');
      if (activeFilter === 'HOODIES') return nameUpper.includes('HOODIE') || nameUpper.includes('SUDADERA');
      return nameUpper.includes(activeFilter);
    }).sort((a, b) => (b.images.length > 1 ? 1 : 0) - (a.images.length > 1 ? 1 : 0));
  }, [activeFilter]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes.length > 0 ? product.sizes[0] : '');
    setModalImageIdx(0);
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    setSelectedSize('');
    setModalImageIdx(0);
  };

  const addToCart = (product, size) => {
    if (!size && product.sizes.length > 0) {
      showToast('Selecciona una talla');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.size === size);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });

    showToast(`${product.name} agregado`);
    closeProductModal();
    setTimeout(() => setIsCartOpen(true), 300);
  };

  const buyNow = (product, size) => {
    if (!size && product.sizes.length > 0) {
      showToast('Selecciona una talla');
      return;
    }
    window.location.href = formatWhatsAppMessage([{ product, size, quantity: 1 }]);
  };

  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, delta) => {
    setCart(prev => prev.map((item, i) => {
      if (i !== index) return item;
      const newQty = item.quantity + delta;
      if (newQty <= 0) return null;
      return { ...item, quantity: newQty };
    }).filter(Boolean));
  };

  const checkoutCart = () => {
    if (cart.length === 0) return;
    window.location.href = formatWhatsAppMessage(cart);
  };

  const cartTotalAmount = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const cartTotalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Get first 4 product images for floating cards in hero
  const heroImages = productsData.slice(0, 4).map(p => p.images[0]);

  return (
    <>
      {/* Ambient Background */}
      <div className="ambient-bg">
        <div className="ambient-orb" />
        <div className="ambient-orb" />
        <div className="ambient-orb" />
      </div>

      {/* Navbar */}
      <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`} id="navbar">
        <div className="brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          FRANKO<span style={{ opacity: 0.6 }}>EC</span>
        </div>
        <div className="nav-actions">
          <button className="cart-btn" onClick={() => setIsCartOpen(true)} aria-label="Abrir carrito">
            <ShoppingBag size={20} />
            {cartTotalItems > 0 && (
              <span className="cart-badge" key={cartTotalItems}>{cartTotalItems}</span>
            )}
          </button>
        </div>
      </nav>

      {/* Hero */}
      <header className="hero" id="hero">
        <div className="hero-floating">
          {heroImages.map((img, i) => (
            <div className="floating-card" key={i}>
              <img src={img} alt="" loading="lazy" />
            </div>
          ))}
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="dot" />
            Nueva Colección 2026
          </div>
          <h1>
            Moda Urbana<br />
            <span className="gradient-text">Sin Límites.</span>
          </h1>
          <p className="hero-subtitle">
            Prendas exclusivas diseñadas para quienes marcan tendencia. 
            Streetwear premium con identidad propia.
          </p>
          <div className="hero-cta-group">
            <a href="#catalogo" className="btn btn-primary">
              <Sparkles size={18} /> Explorar Catálogo
            </a>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <MessageCircle size={18} /> Contactar
            </a>
          </div>
        </div>
      </header>

      {/* Marquee */}
      <div className="marquee-section">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span className="marquee-item" key={i}>
              {item}
              <span className="separator" />
            </span>
          ))}
        </div>
      </div>

      {/* Product Section */}
      <main className="main-container" id="catalogo">
        <div className="section-header">
          <h2 className="section-title">Catálogo</h2>
          <span className="product-count">{filteredProducts.length} productos</span>
        </div>

        {/* Filters */}
        <div className="filters-container" id="filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-chip ${activeFilter === cat ? 'active' : ''}`}
              onClick={() => setActiveFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="products-grid" id="products-grid">
          {filteredProducts.map((product, idx) => {
            const hasSecondary = product.images.length > 1;
            const isFlipped = flippedProducts[product.id] || false;
            const category = getCategory(product.name);

            return (
              <article
                key={product.id}
                className={`product-card ${isFlipped ? 'is-flipped' : ''}`}
                style={{ animationDelay: `${Math.min(idx * 40, 600)}ms` }}
                onClick={() => openProductModal(product)}
              >
                <div className="product-card-image">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className={`primary ${hasSecondary ? 'has-secondary' : ''}`}
                    loading="lazy"
                  />
                  {hasSecondary && (
                    <img
                      src={product.images[1]}
                      alt={`${product.name} vista trasera`}
                      className="secondary"
                      loading="lazy"
                    />
                  )}

                  {hasSecondary && (
                    <button
                      className="flip-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFlippedProducts(prev => ({ ...prev, [product.id]: !prev[product.id] }));
                      }}
                      aria-label="Cambiar vista de imagen"
                    >
                      <RefreshCw size={16} />
                    </button>
                  )}

                  {/* Desktop: quick add overlay */}
                  <div className="quick-add-overlay">
                    <button
                      className="quick-add-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openProductModal(product);
                      }}
                    >
                      <ArrowRight size={16} /> Ver Detalles
                    </button>
                  </div>
                </div>

                <div className="product-card-info">
                  <div className="product-card-category">{category}</div>
                  <h3 className="product-card-name">{product.name}</h3>
                  <div className="product-card-bottom">
                    <div className="product-card-price">${product.price}</div>
                    <div className="product-card-sizes">
                      {product.sizes.slice(0, 3).map(s => (
                        <span key={s} className="size-dot">{s}</span>
                      ))}
                      {product.sizes.length > 3 && (
                        <span className="size-dot">+{product.sizes.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer" id="footer">
        <p>© 2026 FrankoEc — Moda Urbana Premium</p>
        <p style={{ marginTop: '0.5rem' }}>
          Desarrollado con <span style={{ color: 'var(--accent-primary)' }}>♥</span> en Ecuador
        </p>
      </footer>

      {/* ═══ MODAL: Product Detail ═══ */}
      <div
        className={`modal-backdrop ${selectedProduct ? 'open' : ''}`}
        onClick={closeProductModal}
        id="product-modal"
      >
        <div className="modal-panel" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={closeProductModal} aria-label="Cerrar">
            <X size={20} />
          </button>

          {selectedProduct && (
            <>
              <div className="modal-image-wrapper">
                <img
                  src={selectedProduct.images[modalImageIdx] || selectedProduct.images[0]}
                  alt={selectedProduct.name}
                />
                {selectedProduct.images.length > 1 && (
                  <div className="modal-image-dots">
                    {selectedProduct.images.map((_, i) => (
                      <button
                        key={i}
                        className={`modal-image-dot ${modalImageIdx === i ? 'active' : ''}`}
                        onClick={() => setModalImageIdx(i)}
                        aria-label={`Imagen ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-body">
                <div className="modal-category">{getCategory(selectedProduct.name)}</div>
                <h2 className="modal-product-name">{selectedProduct.name}</h2>
                <div className="modal-price">${selectedProduct.price}</div>

                <div className="modal-divider" />

                <div className="modal-section-title">Selecciona tu talla</div>
                <div className="sizes-grid">
                  {selectedProduct.sizes.map(size => (
                    <button
                      key={size}
                      className={`size-option ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary btn-full"
                    onClick={() => addToCart(selectedProduct, selectedSize)}
                  >
                    <ShoppingBag size={18} /> Agregar al Carrito
                  </button>
                  <button
                    className="btn btn-whatsapp btn-full"
                    onClick={() => buyNow(selectedProduct, selectedSize)}
                  >
                    <MessageCircle size={18} /> Comprar Ahora
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ═══ CART SIDEBAR ═══ */}
      <div
        className={`cart-overlay ${isCartOpen ? 'open' : ''}`}
        onClick={() => setIsCartOpen(false)}
      />
      <aside className={`cart-sidebar ${isCartOpen ? 'open' : ''}`} id="cart-sidebar">
        <div className="cart-header">
          <h2>Tu Carrito ({cartTotalItems})</h2>
          <button className="cart-close" onClick={() => setIsCartOpen(false)} aria-label="Cerrar carrito">
            <X size={20} />
          </button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={56} />
              <p>Tu carrito está vacío</p>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsCartOpen(false)}>
                Explorar productos
              </button>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={`${item.product.id}-${item.size}-${index}`} className="cart-item" style={{ animationDelay: `${index * 50}ms` }}>
                <img src={item.product.images[0]} alt={item.product.name} className="cart-item-img" />
                <div className="cart-item-details">
                  <div className="cart-item-name">{item.product.name}</div>
                  <div className="cart-item-meta">
                    Talla: {item.size}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '0.2rem 0.5rem', width: 'auto' }}
                      onClick={() => updateQuantity(index, -1)}
                    >−</button>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.quantity}</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '0.2rem 0.5rem', width: 'auto' }}
                      onClick={() => updateQuantity(index, 1)}
                    >+</button>
                  </div>
                  <div className="cart-item-price">${item.product.price * item.quantity}</div>
                </div>
                <button className="cart-item-remove" onClick={() => removeFromCart(index)} aria-label="Eliminar">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total-row">
              <span className="cart-total-label">Total</span>
              <span className="cart-total-value">${cartTotalAmount}</span>
            </div>
            <button className="btn btn-whatsapp btn-full" onClick={checkoutCart}>
              <MessageCircle size={18} /> Completar Pedido
            </button>
          </div>
        )}
      </aside>

      {/* ═══ TOAST ═══ */}
      <div className={`toast ${toastVisible ? 'show' : ''}`}>
        <div className="toast-icon">
          <Check size={16} color="#fff" />
        </div>
        <span className="toast-text">{toastMessage}</span>
      </div>
    </>
  );
}

export default App;
