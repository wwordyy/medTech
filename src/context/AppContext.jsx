import { createContext, useContext, useReducer, useEffect } from 'react';
import { loginUser } from '../api/auth.js';
import { getCart, addToCart as addToCartAPI, removeFromCart as removeFromCartAPI, clearCart as clearCartAPI, updateCartItemQuantity as updateCartItemQuantityAPI } from '../api/cart.js';

const AppContext = createContext();

const initialState = {
  user: null,
  cart: [],
  loading: false,
  error: null,
  isAuthenticated: false
};

function appReducer(state, action) {
  switch (action.type) {

    case 'loadingSet':
      return { 
        ...state, 
        loading: action.payload 
      };

    case 'errorSet':
      return { 
        ...state, 
        error: action.payload, 
        loading: false 
      };

    case 'errorClear':
      return { 
        ...state, 
        error: null 
      };

    case 'succesLogin':
      return { 
        ...state, 
        user: action.payload, 
        isAuthenticated: true, 
        loading: false, 
        error: null 
      };

    case 'logout':
      return { 
        ...state, 
        user: null, 
        isAuthenticated: false, 
        cart: [], 
        error: null 
      };

    case 'cartSet':
      return { 
        ...state, 
        cart: action.payload 
      };

    case 'cartAdd': {
      const existing = state.cart.find(item => item.product_id === action.payload.product_id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.product_id === action.payload.product_id
              ? { ...item, quantity: (item.quantity || 1) + 1 }
              : item
          )
        };
      }
      return { ...state, cart: [...state.cart, { ...action.payload, quantity: action.payload.quantity ?? 1 }] };
    }

    case 'cartRemove':
      return { 
        ...state, 
        cart: state.cart.filter(item => item.id_cart_items !== action.payload) 
      };

    case 'cartUpdate':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.id_cart_items === action.payload.id_cart_items
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };

    case 'cartClear':
      return { ...state, cart: [] };

    default:
      return state;
  }
}

export function AppProvider({ children }) {

  const [state, dispatch] = useReducer(appReducer, initialState);

  // Проверяем сохраненного пользователя при загрузке
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {

        const user = JSON.parse(savedUser);
        dispatch({ type: 'succesLogin', payload: user });
        loadUserCart(user.id_users || user.userId);

      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  const loadUserCart = async (userId) => {
    if (!userId) return;

    try {
      const cartItems = await getCart(userId);
      dispatch({ type: 'cartSet', payload: cartItems });
    } catch (error) {
      console.error('Error loading cart:', error.message);
    }
  };

  const login = async (email, password) => {

    try {
      dispatch({ type: 'loadingSet', payload: true });
      dispatch({ type: 'errorClear' });

      const response = await loginUser(email, password);
      const user = response.user; 
      localStorage.setItem('user', JSON.stringify(user));

      dispatch({ type: 'succesLogin', payload: user });

      await loadUserCart(user.userId || user.id_users);

      return user;

    } catch (error) {

      dispatch({ type: 'errorSet', payload: error.message });
      throw error;
    }
  };

  const logout = () => {

    localStorage.removeItem('user');
    dispatch({ type: 'logout' });
  };

  const addToCart = async (product) => {
    if (!state.user) throw new Error('Войдите в систему');
    const uid = state.user.id_users || state.user.userId;
    const productId = product.id_products;
    if (!uid || !productId) throw new Error('Не указан пользователь или товар');
    const res = await addToCartAPI(uid, productId, 1);
    const item = {
      ...res,
      product_name: product.product_name,
      price: product.price,
      image: product.image,
      quantity: res.quantity ?? 1,
    };
    dispatch({ type: 'cartAdd', payload: item });
  };

  const removeFromCart = async (cartItemId) => {

    if (!state.user) throw new Error('Необходимо войти в систему');

    await removeFromCartAPI(cartItemId);
    dispatch({ type: 'cartRemove', payload: cartItemId });
  };

  const clearCart = async () => {

    if (!state.user) throw new Error('Необходимо войти в систему');
    await clearCartAPI(state.user.id_users || state.user.userId);
    dispatch({ type: 'cartClear' });
  };

  const updateCartItem = async (cartItemId, quantity) => {
    if (quantity <= 0) {
      dispatch({ type: 'cartRemove', payload: cartItemId });
      return;
    }
    // Persist to server
    try {
      await updateCartItemQuantityAPI(cartItemId, quantity);
      dispatch({ 
        type: 'cartUpdate', 
        payload: { id_cart_items: cartItemId, quantity } 
      });
    } catch (e) {
      console.error('Ошибка обновления количества:', e.message);
    }
  };

  const clearError = () => {
    dispatch({ type: 'errorClear' });
  };

  /**
   * Проверка, является ли текущий пользователь администратором
   * @returns {boolean}
   */
  const isAdmin = () => {
    if (!state.user) return false;
    // Проверяем roleId (1 = admin) или role_name = 'admin'
    return state.user.roleId === 1 || state.user.role_id === 1;
  };

  return (
    <AppContext.Provider value={{
      ...state,
      login,
      logout,
      addToCart,
      removeFromCart,
      clearCart,
      updateCartItem,
      clearError,
      isAdmin
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp должен использоваться в рамках AppProvider');
  return context;
}

