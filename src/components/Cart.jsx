import { useState } from 'react';
import { useApp } from '../context/AppContext';
import OrderForm from './OrderForm';

export default function Cart() {
  const { cart, updateCartItem, removeFromCart, clearCart, loading, error } = useApp();
  const [orderFormOpen, setOrderFormOpen] = useState(false);

  const setQty = (cartItemId, qty) => {
    updateCartItem(cartItemId, qty);
  };

  const total = cart.reduce(
    (acc, it) => acc + parseFloat(it.price || 0) * (it.quantity || 1),
    0
  );

  const onOrderDone = () => {
    setOrderFormOpen(false);
    clearCart();
  };

  if (loading) return <div className="placeholder">Загрузка...</div>;

  return (
    <div className="cart-page">
      <h2>Корзина</h2>
      {error && <div className="error-message">{error}</div>}
      {cart.length === 0 ? (
        <div className="empty-cart">Корзина пуста</div>
      ) : (
        <>
          <div className="cart-products">
            {cart.map((it) => (
              <div key={it.id_cart_items} className="cart-product">
                <img
                  src={it.image || 'https://via.placeholder.com/100/0077C8/FFFFFF?text=OM'}
                  alt={it.product_name || 'Товар'}
                  className="cart-product-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://via.placeholder.com/100/0077C8/FFFFFF?text=OM';
                  }}
                />
                <div className="cart-product-info">
                  <div className="cart-product-name">
                    {it.product_name || 'Без названия'}
                  </div>
                  <div className="cart-product-price">
                    {parseFloat(it.price || 0).toFixed(2)} ₽
                  </div>
                  <div className="cart-product-quantity">
                    Количество: {it.quantity || 1}
                  </div>
                  <div className="item-total">
                    Итого: {(parseFloat(it.price || 0) * (it.quantity || 1)).toFixed(2)} ₽
                  </div>
                </div>
                <div className="quantity-controls">
                  <button
                    type="button"
                    className="quantity-btn"
                    onClick={() => setQty(it.id_cart_items, (it.quantity || 1) - 1)}
                    disabled={(it.quantity || 1) <= 1}
                  >
                    −
                  </button>
                  <div className="quantity-display">{it.quantity || 1}</div>
                  <button
                    type="button"
                    className="quantity-btn"
                    onClick={() => setQty(it.id_cart_items, (it.quantity || 1) + 1)}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFromCart(it.id_cart_items)}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: '1.25rem',
              padding: '1rem',
              background: 'var(--bg-card)',
              borderRadius: 'var(--radius)',
              textAlign: 'right',
              boxShadow: 'var(--shadow)',
              border: '2px solid var(--border)',
            }}
          >
            <div className="cart-total">Итого: {total.toFixed(2)} ₽</div>
            <div className="cart-actions">
              <button type="button" onClick={() => setOrderFormOpen(true)} className="order-btn">
                Оформить заказ
              </button>
              <button type="button" onClick={clearCart} className="clear-btn">
                Очистить корзину
              </button>
            </div>
          </div>
        </>
      )}

      {orderFormOpen && (
        <div className="order-modal">
          <div className="order-modal-content">
            <button type="button" className="close-btn" onClick={() => setOrderFormOpen(false)}>
              ×
            </button>
            <OrderForm cart={cart} onOrderSuccess={onOrderDone} />
          </div>
        </div>
      )}
    </div>
  );
}

