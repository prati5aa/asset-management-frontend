import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import UserNav from '../../Component/UserNav';
import ReturnModal from '../../Component/ReturnModal';
import { getAssetsApi } from '../../api/AssetApi';
import {
  checkoutAssetApi,
  getMyActiveApi,
} from '../../api/transactionApi';

const CHECKOUT_LIMIT_MSG =
  'Maximum checkout limit of 3 assets reached. Please return an item first.';

const EmployeeDashboard = () => {
  const [activeHolds, setActiveHolds] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const [limitError, setLimitError] = useState('');
  const [returnTx, setReturnTx] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [activeRes, catalogRes] = await Promise.all([
        getMyActiveApi(),
        getAssetsApi(),
      ]);

          console.log("Active Response:", activeRes);
    console.log("Catalog Response:", catalogRes.data);

      setActiveHolds(activeRes.data || []);
      setCatalog(catalogRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckout = async (assetId) => {
    setLimitError('');
    setCheckoutLoading(assetId);
    try {
      await checkoutAssetApi(assetId);
      toast.success('Asset checked out successfully');
      await loadData();
    } catch (err) {
      if (err.response?.status === 400) {
        setLimitError(CHECKOUT_LIMIT_MSG);
      } else {
        toast.error(err.response?.data?.message || 'Checkout failed');
      }
    } finally {
      setCheckoutLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-navy text-text-1">
      <UserNav />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-10">
        <header>
          <p className="text-green text-xs font-mono tracking-[0.3em] uppercase mb-1">
            Employee Workspace
          </p>
          <h1 className="font-display font-extrabold text-3xl tracking-tight">
            My Dashboard
          </h1>
          <p className="text-text-2 text-sm mt-1">
            Manage your active holds and browse available hardware
          </p>
        </header>

        {limitError && (
          <div
            role="alert"
            className="rounded-xl border border-red/40 bg-red/10 px-5 py-4 text-red
                       text-sm font-medium leading-relaxed"
          >
            {limitError}
          </div>
        )}

        {/* Active holds */}
        <section>
          <div className="mb-5">
            <h2 className="font-display font-bold text-xl">My Active Holds</h2>
            <p className="text-text-3 text-xs mt-1">
              Assets currently in your possession
            </p>
          </div>

          {loading ? (
            <p className="text-text-2 text-sm">Loading your holds…</p>
          ) : activeHolds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-6 py-12
                            text-center text-text-2 text-sm">
              You have no checked-out assets right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeHolds.map((tx) => {
                const asset = tx.assetId;
                if (!asset) return null;
                return (
                  <article
                    key={tx._id}
                    className="rounded-2xl border border-border bg-navy-2 overflow-hidden
                               flex flex-col hover:border-border-2 transition-colors"
                  >
                    <div className="aspect-video bg-navy-3 overflow-hidden">
                      {asset.image ? (
                        <img
                          src={asset.image}
                          alt={asset.item_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-text-3
                                        text-xs font-mono">
                          NO IMAGE
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs font-mono text-amber uppercase tracking-widest mb-1">
                        Checked Out
                      </p>
                      <h3 className="font-display font-bold text-lg leading-tight">
                        {asset.item_name}
                      </h3>
                      <p className="text-text-2 text-xs mt-1 font-mono">
                        {asset.category} · {asset.serial_number}
                      </p>
                      <p className="text-text-3 text-xs mt-2 flex-1">
                        {asset.manufacturer} · {asset.department}
                      </p>
                      <button
                        type="button"
                        onClick={() => setReturnTx(tx)}
                        className="mt-4 w-full rounded-lg bg-amber py-2.5 text-sm font-mono
                                   font-bold text-navy hover:bg-yellow-400 transition-colors"
                      >
                        Return Asset
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Catalog */}
        <section>
          <div className="mb-5">
            <h2 className="font-display font-bold text-xl">Available Hardware Catalog</h2>
            <p className="text-text-3 text-xs mt-1">
              Browse on-shelf equipment ready for checkout
            </p>
          </div>

          {loading ? (
            <p className="text-text-2 text-sm">Loading catalog…</p>
          ) : catalog.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-6 py-12
                            text-center text-text-2 text-sm">
  
              No hardware is available right now. Check back later.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {catalog.map((asset) => (
                <article
                  key={asset._id}
                  className="group rounded-2xl border border-border bg-navy-2 overflow-hidden
                             flex flex-col hover:border-cyan/40 transition-colors"
                >
                  <div className="aspect-[4/3] bg-navy-3 overflow-hidden relative">
                    {asset.image ? (
                      <img
                        src={asset.image}
                        alt={asset.item_name}
                        className="w-full h-full object-cover group-hover:scale-105
                                   transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-text-3
                                      text-xs font-mono">
                        NO IMAGE
                      </div>
                    )}
                    <span className="absolute top-2 right-2 rounded-full bg-green/15
                                     border border-green/30 px-2 py-0.5 text-[10px]
                                     font-mono text-green uppercase tracking-wider">
                      Available
                    </span>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-display font-semibold text-base leading-snug">
                      {asset.item_name}
                    </h3>
                    <p className="text-text-2 text-xs mt-1">{asset.category}</p>
                    <p className="text-text-3 text-xs mt-2 font-mono flex-1">
                      {asset.manufacturer}
                    </p>
                    <button
                      type="button"
                      disabled={checkoutLoading === asset._id}
                      onClick={() => handleCheckout(asset._id)}
                      className="mt-4 w-full rounded-lg border border-cyan/40 bg-cyan/10
                                 py-2 text-sm font-mono font-semibold text-cyan
                                 hover:bg-cyan hover:text-navy transition-colors
                                 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {checkoutLoading === asset._id ? 'Processing…' : 'Check Out'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {returnTx && (
        <ReturnModal
          transaction={returnTx}
          onClose={() => setReturnTx(null)}
          onReturned={loadData}
        />
      )}
    </div>
  );
};

export default EmployeeDashboard;
