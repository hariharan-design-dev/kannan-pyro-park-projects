'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { 
  fetchCategories, 
  createCategory, 
  updateCategory, 
  deleteCategory, 
  CategoryData 
} from '@/lib/products-service';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Search, 
  RefreshCw,
  Tag,
  Layers
} from 'lucide-react';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryData | null>(null);
  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catActive, setCatActive] = useState(true);

  // Status feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteErrorMessage, setDeleteErrorMessage] = useState('');

  async function loadCategoriesData() {
    setIsLoading(true);
    setDeleteErrorMessage('');
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategoriesData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setCatName('');
    setCatDescription('');
    setCatActive(true);
    setErrorMessage('');
    setSuccessMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat: CategoryData) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatDescription(cat.description || '');
    setCatActive(cat.is_active);
    setErrorMessage('');
    setSuccessMessage('');
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!catName.trim()) {
      setErrorMessage('Please enter a valid category name.');
      return;
    }

    // Check duplicate category name (case-insensitive & trimmed)
    const normalizedInput = catName.trim().toLowerCase();
    const isDuplicate = categories.some(
      (c) => c.name.trim().toLowerCase() === normalizedInput && c.id !== editingCategory?.id
    );

    if (isDuplicate) {
      setErrorMessage(`Category '${catName.trim()}' already exists.`);
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: catName,
          description: catDescription,
          is_active: catActive,
        });
        setSuccessMessage('Category updated successfully!');
      } else {
        await createCategory({
          name: catName,
          description: catDescription,
          is_active: catActive,
        });
        setSuccessMessage('Category created successfully!');
      }

      await loadCategoriesData();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (cat: CategoryData) => {
    try {
      await updateCategory(cat.id, { is_active: !cat.is_active });
      await loadCategoriesData();
    } catch (err: any) {
      alert(err.message || 'Failed to update category status.');
    }
  };

  const handleDeleteCategory = async (cat: CategoryData) => {
    setDeleteErrorMessage('');
    if (!confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;

    try {
      await deleteCategory(cat.id);
      await loadCategoriesData();
    } catch (err: any) {
      setDeleteErrorMessage(err.message || 'Failed to delete category.');
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex min-h-screen bg-stone-100/60 text-gray-900 font-noto">
      <AdminSidebar activeTab="inventory" />

      <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-poppins font-bold text-[#8C7318] uppercase tracking-wider">
              <Tag className="w-4 h-4" />
              <span>DYNAMIC CATEGORY MANAGEMENT</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
              Categories
            </h1>
            <p className="font-noto text-xs text-gray-500 font-light">
              Manage product categories synchronized dynamically across Supabase database, Admin, and Customer catalogue.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 bg-[#8C7318] hover:bg-[#786912] text-white px-5 py-3 rounded-xl font-poppins font-bold text-xs shadow-sm transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Category</span>
          </button>
        </div>

        {/* Global Delete Error Feedback */}
        {deleteErrorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs font-poppins font-semibold flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{deleteErrorMessage}</span>
            </div>
            <button
              onClick={() => setDeleteErrorMessage('')}
              className="text-red-500 hover:text-red-800 font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Actions Bar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category name..."
              className="w-full bg-stone-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
            />
          </div>

          <span className="font-poppins text-xs font-bold text-gray-500">
            Total Categories: <strong className="text-gray-900">{filteredCategories.length}</strong>
          </span>
        </div>

        {/* Categories Table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
          {isLoading ? (
            <div className="py-16 text-center text-gray-400 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#8C7318]" />
              <p className="font-poppins text-xs">Loading categories from Supabase...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-16 text-center text-gray-400 space-y-2">
              <Layers className="w-8 h-8 mx-auto text-gray-300 stroke-[1.5]" />
              <p className="font-serif text-lg font-bold text-gray-700">No Categories Found</p>
              <p className="font-noto text-xs max-w-sm mx-auto">
                {searchQuery ? 'No category matches your search filter.' : 'No categories present in public.categories. Create your first category above.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-noto">
                <thead className="bg-stone-50 font-poppins font-bold text-[10px] text-gray-500 uppercase border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3.5">Category Name</th>
                    <th className="px-6 py-3.5">Slug</th>
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5 text-center">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  {filteredCategories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="px-6 py-4 font-poppins font-bold text-gray-900">
                        {cat.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-gray-500 text-[11px]">
                        {cat.slug}
                      </td>
                      <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                        {cat.description || 'No description provided.'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(cat)}
                          className={`px-3 py-1 rounded-full text-[10px] font-poppins font-bold transition-all ${
                            cat.is_active
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                          }`}
                        >
                          {cat.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(cat)}
                          className="p-1.5 hover:bg-amber-50 text-gray-600 hover:text-[#8C7318] rounded-lg transition-colors inline-flex items-center gap-1 font-poppins font-semibold text-[11px]"
                          title="Edit Category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-colors inline-flex items-center gap-1 font-poppins font-semibold text-[11px]"
                          title="Safe Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* CREATE / EDIT CATEGORY MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-scaleUp">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h3 className="font-serif text-2xl font-bold text-gray-900">
                  {editingCategory ? 'Edit Category' : 'Create Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-poppins font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMessage}</span>
                </div>
              )}

              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider block">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Kids Special, Ground Chakkars"
                    className="w-full bg-stone-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-poppins text-xs font-bold text-gray-800 uppercase tracking-wider block">
                    Description (Optional)
                  </label>
                  <textarea
                    value={catDescription}
                    onChange={(e) => setCatDescription(e.target.value)}
                    placeholder="Brief description of this fireworks category..."
                    rows={3}
                    className="w-full bg-stone-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-noto text-gray-900 focus:outline-none focus:border-[#8C7318]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="catActiveCheck"
                    checked={catActive}
                    onChange={(e) => setCatActive(e.target.checked)}
                    className="w-4 h-4 text-[#8C7318] rounded focus:ring-0"
                  />
                  <label htmlFor="catActiveCheck" className="font-poppins text-xs font-semibold text-gray-800 cursor-pointer">
                    Active Category (Visible for product creation & filtering)
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 font-poppins text-xs font-semibold text-gray-600 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-[#8C7318] hover:bg-[#786912] text-white font-poppins text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
