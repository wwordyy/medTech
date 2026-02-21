import { useState, useEffect } from 'react';
import { getProductReviews, createReview, deleteReview } from '../api/reviews';
import { useApp } from '../context/AppContext';

export default function Reviews({ productId, onReviewDeleted }) {
  const { user, isAdmin } = useApp();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await getProductReviews(productId);
      setReviews(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) loadReviews();
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      alert('Необходимо войти в систему');
      return;
    }

    try {
      setSubmitting(true);
      const errs = {};
      if (!String(formData.rating || '').trim()) errs.rating = 'Оценка обязательна';
      if (!String(formData.comment || '').trim()) errs.comment = 'Комментарий обязателен';
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        setSubmitting(false);
        return;
      }
      
      const reviewData = {
        user_id: user.userId || user.id_users,
        product_id: productId,
        rating: formData.rating,
        comment: formData.comment
      };

      await createReview(reviewData);
      
      alert('Отзыв успешно добавлен!');
      setFormData({ rating: 5, comment: '' });
      setShowForm(false);
      loadReviews(); // Перезагружаем отзывы

    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="reviews-loading">Загрузка отзывов...</div>;
  }

  return (
    <div className="reviews">
      <h3>Отзывы ({reviews.length})</h3>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {user && (
        <div className="reviews-form-section">
          {!showForm ? (
            <button 
              className="form-btn"
              onClick={() => setShowForm(true)}
            >
              Оставить отзыв
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="review-form">
              <h4>Оставить отзыв</h4>
              
              <div className="form-group">
                <label htmlFor="rating">Оценка:</label>
                <select
                  id="rating"
                  name="rating"
                  value={formData.rating}
                  onChange={handleChange}
                >
                  <option value="5">5 - Отлично</option>
                  <option value="4">4 - Хорошо</option>
                  <option value="3">3 - Удовлетворительно</option>
                  <option value="2">2 - Плохо</option>
                  <option value="1">1 - Очень плохо</option>
                </select>
                {fieldErrors.rating && (
                  <span className="field-error">{fieldErrors.rating}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="comment">Комментарий:</label>
                <textarea
                  id="comment"
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  placeholder="Оставьте комментарий..."
                  rows="3"
                />
                {fieldErrors.comment && (
                  <span className="field-error">{fieldErrors.comment}</span>
                )}
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="form-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Отправка...' : 'Отправить отзыв'}
                </button>
                <button 
                  type="button" 
                  className="form-btn secondary"
                  onClick={() => setShowForm(false)}
                >
                  Отмена
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p>Отзывов пока нет</p>
        ) : (
          reviews.map(review => (
            <div key={review.id_reviews} className="review-item">
              <div className="review-header">
                <span className="review-author">{review.username}</span>
                <span className="review-rating">
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </span>
                <span className="review-date">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
                {isAdmin() && (
                  <button
                    onClick={async () => {
                      if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
                      try {
                        const userId = user?.userId || user?.id_users;
                        await deleteReview(review.id_reviews, userId);
                        alert('Отзыв удален');
                        loadReviews();
                        if (onReviewDeleted) onReviewDeleted();
                      } catch (err) {
                        alert(err.message);
                      }
                    }}
                    className="delete-btn"
                    style={{ 
                      backgroundColor: '#f44336', 
                      color: 'white', 
                      border: 'none', 
                      padding: '5px 10px', 
                      borderRadius: '4px',
                      cursor: 'pointer',
                      marginLeft: '10px'
                    }}
                  >
                    Удалить
                  </button>
                )}
              </div>
              {review.comment && (
                <div className="review-comment">{review.comment}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
