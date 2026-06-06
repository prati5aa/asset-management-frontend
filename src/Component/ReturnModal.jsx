import { useState } from 'react';
import toast from 'react-hot-toast';
import { returnAssetApi } from '../api/transactionApi';

const LABELS = ['', 'Poor — needs repair', 'Fair — visible wear', 'Good — minor marks', 'Very good — barely used', 'Excellent — like new'];

const ReturnModal = ({ transaction, onClose, onReturned }) => {
  const [rating, setRating]   = useState(0);
  const [hover, setHover]     = useState(0);
  const [loading, setLoading] = useState(false);

  const handleReturn = async () => {
    if (!rating) return;
    setLoading(true);
    try {
      await returnAssetApi(transaction._id, rating);
      toast.success(`Asset returned — condition: ${rating}/5`);
      onReturned();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Return failed');
    } finally {
      setLoading(false);
    }
  };

  const active = hover || rating;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center"
         onClick={onClose}>
      <div className="bg-navy-2 border border-border-2 rounded-2xl p-8 w-[420px] max-w-[95vw]"
           onClick={e => e.stopPropagation()}>
        <h2 className="font-display font-bold text-xl mb-1">Return Asset</h2>
        <p className="text-text-2 text-xs mb-6 leading-relaxed">
          Rate the condition of{' '}
          <span className="text-text-1 font-medium">
            {transaction?.assetId?.item_name}
          </span>{' '}
          before returning.
        </p>

       
        <div className="flex justify-center gap-3 mb-3">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              className={`w-12 h-12 rounded-lg border font-mono text-sm font-medium
                          transition-all duration-150
                          ${n <= active
                            ? 'bg-amber/10 border-amber text-amber scale-105'
                            : 'bg-navy-3 border-border text-text-3 hover:border-border-2'}`}>
              {n}
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-text-2 mb-6 h-4">
          {active ? LABELS[active] : 'Select a condition score to continue'}
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-border text-text-2
                       text-sm font-mono hover:border-border-2 hover:text-text-1 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleReturn}
            disabled={!rating || loading}
            className="flex-[2] py-2.5 rounded-lg bg-amber text-navy text-sm font-mono
                       font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed
                       enabled:hover:bg-yellow-500">
            {loading ? 'RETURNING...' : 'CONFIRM RETURN'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReturnModal;