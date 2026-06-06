import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { createAssetApi, updateAssetApi } from '../api/AssetApi';

const CATEGORIES   = ['Laptop', 'Monitor', 'Keyboard', 'Mouse', 'Other'];
const DEPARTMENTS  = ['Engineering', 'HR', 'Design', 'Marketing', 'Finance', 'Operations'];
const EMPTY = { item_name:'', image:'', category:'Laptop', serial_number:'', manufacturer:'', department:'Engineering' };

const AssetModal = ({ asset, onClose, onSaved }) => {
  const [form, setForm]       = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const isEdit = !!asset;

  useEffect(() => {
    
    setForm(asset ? { ...asset } : EMPTY);
  }, [asset]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    const { item_name, image, serial_number, manufacturer } = form;
    if (!item_name || !image || !serial_number || !manufacturer)
      return toast.error('Please fill in all required fields');

    setLoading(true);
    try {
      if (isEdit) {
        await updateAssetApi(asset._id, form);
        toast.success('Asset updated');
      } else {
        await createAssetApi(form);
        toast.success('Asset created');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center"
         onClick={onClose}>
      <div className="bg-navy-2 border border-border-2 rounded-2xl p-8 w-[500px] max-w-[95vw]
                      animate-[fadeIn_0.2s_ease]"
           onClick={e => e.stopPropagation()}>
        <h2 className="font-display font-bold text-xl mb-1">
          {isEdit ? 'Edit Asset' : 'Add New Asset'}
        </h2>
        <p className="text-text-2 text-xs mb-6">
          {isEdit ? 'Update hardware details below.' : 'Register a new item into inventory.'}
        </p>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Item Name',     key: 'item_name',     placeholder: 'MacBook Pro 14"' },
            { label: 'Serial Number', key: 'serial_number', placeholder: 'APL-MBP-0001' },
            { label: 'Manufacturer',  key: 'manufacturer',  placeholder: 'Apple' },
            { label: 'Image URL',     key: 'image',         placeholder: 'https://…' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-xs tracking-widest text-text-2 uppercase mb-1.5">
                {label}
              </label>
              <input
                className="w-full bg-navy-3 border border-border rounded-lg px-3 py-2
                           text-sm font-mono text-text-1 placeholder-text-3
                           outline-none focus:border-cyan transition-colors"
                value={form[key]}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
              />
            </div>
          ))}

          <div>
            <label className="block text-xs tracking-widest text-text-2 uppercase mb-1.5">
              Category
            </label>
            <select
              className="w-full bg-navy-3 border border-border rounded-lg px-3 py-2
                         text-sm font-mono text-text-2 outline-none focus:border-cyan transition-colors"
              value={form.category}
              onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs tracking-widest text-text-2 uppercase mb-1.5">
              Department
            </label>
            <select
              className="w-full bg-navy-3 border border-border rounded-lg px-3 py-2
                         text-sm font-mono text-text-2 outline-none focus:border-cyan transition-colors"
              value={form.department}
              onChange={e => set('department', e.target.value)}>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-border text-text-2 text-sm
                       font-mono hover:border-border-2 hover:text-text-1 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-[2] py-2.5 rounded-lg bg-cyan text-navy text-sm font-mono
                       font-medium hover:bg-cyan-2 transition-colors disabled:opacity-50
                       disabled:cursor-not-allowed">
            {loading ? 'SAVING...' : isEdit ? 'UPDATE ASSET' : 'CREATE ASSET'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssetModal;