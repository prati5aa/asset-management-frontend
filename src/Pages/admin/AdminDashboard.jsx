import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import UserNav from '../../Component/UserNav';
import MetricCard from '../../Component/MetricCard';
import AssetModal from '../../Component/AssetModal';
import {
  deleteAssetApi,
  getAdminAssetsApi,
  getMetricsApi,
} from '../../api/AssetApi';

const CATEGORIES = ['', 'Laptop', 'Monitor', 'Keyboard', 'Mouse', 'Other'];

const statusStyles = {
  available: 'bg-green/10 text-green border-green/30',
  checked_out: 'bg-amber/10 text-amber border-amber/30',
};

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [modalAsset, setModalAsset] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [metricsRes, assetsRes] = await Promise.all([
        getMetricsApi(),
        getAdminAssetsApi({ limit: 200 }),
      ]);
      setMetrics(metricsRes.data);
      setAssets(assetsRes.data.assets || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const departments = useMemo(() => {
    const set = new Set(assets.map((a) => a.department).filter(Boolean));
    return ['', ...Array.from(set).sort()];
  }, [assets]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((asset) => {
      const matchesName =
        !q || asset.item_name?.toLowerCase().includes(q);
      const matchesCategory =
        !categoryFilter || asset.category === categoryFilter;
      const matchesDepartment =
        !departmentFilter || asset.department === departmentFilter;
      return matchesName && matchesCategory && matchesDepartment;
    });
  }, [assets, search, categoryFilter, departmentFilter]);

  const openCreate = () => {
    setModalAsset(null);
    setShowModal(true);
  };

  const openEdit = (asset) => {
    setModalAsset(asset);
    setShowModal(true);
  };

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete "${asset.item_name}" from inventory?`)) return;

    try {
      await deleteAssetApi(asset._id);
      toast.success('Asset deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-navy text-text-1">
      <UserNav />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <header>
          <p className="text-cyan text-xs font-mono tracking-[0.3em] uppercase mb-1">
            IT Control Room
          </p>
          <h1 className="font-display font-extrabold text-3xl tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-text-2 text-sm mt-1">
            Live inventory metrics and asset lifecycle management
          </p>
        </header>

        {/* Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            label="Total Assets in Inventory"
            value={metrics?.totalAssets ?? '—'}
            sub="All registered hardware"
            color="cyan"
          />
          <MetricCard
            label="Active Outward Loans"
            value={metrics?.checkedOut ?? '—'}
            sub="Currently checked out"
            color="amber"
          />
          <MetricCard
            label="Available On-Shelf"
            value={metrics?.available ?? '—'}
            sub="Ready for checkout"
            color="green"
          />
        </section>

        {/* Inventory */}
        <section className="rounded-2xl border border-border bg-navy-2 overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4
                          px-6 py-5 border-b border-border">
            <div>
              <h2 className="font-display font-bold text-lg">Inventory Management</h2>
              <p className="text-text-3 text-xs mt-0.5">
                {filteredAssets.length} of {assets.length} assets shown
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="shrink-0 rounded-lg bg-cyan px-4 py-2 text-sm font-mono font-semibold
                         text-navy hover:bg-cyan-2 transition-colors"
            >
              + Add New Asset
            </button>
          </div>

          {/* Filters */}
          <div className="px-6 py-4 border-b border-border bg-navy/50 grid grid-cols-1
                          sm:grid-cols-3 gap-3">
            <input
              type="search"
              placeholder="Search by item name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-border bg-navy-3 px-3 py-2 text-sm
                         text-text-1 placeholder-text-3 outline-none focus:border-cyan"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-border bg-navy-3 px-3 py-2 text-sm
                         text-text-2 outline-none focus:border-cyan"
            >
              <option value="">All categories</option>
              {CATEGORIES.filter(Boolean).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-border bg-navy-3 px-3 py-2 text-sm
                         text-text-2 outline-none focus:border-cyan"
            >
              <option value="">All departments</option>
              {departments.filter(Boolean).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-text-3 text-xs
                               font-mono tracking-widest uppercase">
                  <th className="px-6 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Serial</th>
                  <th className="px-4 py-3 font-medium">Manufacturer</th>
                  <th className="px-4 py-3 font-medium">Department</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-2">
                      Loading inventory…
                    </td>
                  </tr>
                ) : filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-2">
                      No assets match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => (
                    <tr
                      key={asset._id}
                      className="border-b border-border/60 hover:bg-navy-3/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-text-1">
                        {asset.item_name}
                      </td>
                      <td className="px-4 py-4 text-text-2">{asset.category}</td>
                      <td className="px-4 py-4 font-mono text-xs text-text-2">
                        {asset.serial_number}
                      </td>
                      <td className="px-4 py-4 text-text-2">{asset.manufacturer}</td>
                      <td className="px-4 py-4 text-text-2">{asset.department}</td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5
                                      text-xs font-mono capitalize
                                      ${statusStyles[asset.status] || ''}`}
                        >
                          {asset.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(asset)}
                            className="rounded border border-border px-3 py-1 text-xs
                                       font-mono text-cyan hover:border-cyan/50 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(asset)}
                            className="rounded border border-border px-3 py-1 text-xs
                                       font-mono text-red hover:border-red/50 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {showModal && (
        <AssetModal
          asset={modalAsset}
          onClose={() => setShowModal(false)}
          onSaved={loadData}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
