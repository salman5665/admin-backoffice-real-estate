'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/FormControls';
import { Modal } from '@/components/ui/Modal';

const INITIAL_FORM = {
  title: '',
  listingType: 'RENT',
  propertyType: 'APARTMENT',
  status: 'AVAILABLE',
  city: '',
  locality: '',
  price: '',
  areaSqFt: '',
  bedrooms: '2',
  agentName: '',
  ownerName: '',
};

export function PropertyFormModal({ open, property, onClose, onSaved }) {
  const isEditing = Boolean(property);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrorMessage('');
    if (property) {
      setForm({
        title: property.title || '',
        listingType: property.listingType || 'RENT',
        propertyType: property.propertyType || 'APARTMENT',
        status: property.status || 'AVAILABLE',
        city: property.city || '',
        locality: property.locality || '',
        price: String(property.price ?? ''),
        areaSqFt: String(property.areaSqFt ?? ''),
        bedrooms: String(property.bedrooms ?? 0),
        agentName: property.agentName || '',
        ownerName: property.ownerName || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [open, property]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        areaSqFt: Number(form.areaSqFt),
        bedrooms: Number(form.bedrooms || 0),
      };

      const url = isEditing ? `/api/properties/${property.id}` : '/api/properties';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        const firstDetail = json?.error?.details?.[0]?.message;
        throw new Error(firstDetail || json?.error?.message || 'Failed to save property');
      }

      onSaved(json.data.property, isEditing);
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save property');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? `Edit ${property.code}` : 'Add New Property Listing'}
      subtitle={
        isEditing
          ? 'Updates are automatically recorded in the audit log.'
          : 'Creates a new rental or resale property record.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {errorMessage}
          </div>
        ) : null}

        <Input
          id="prop-title"
          label="Property Title *"
          required
          minLength={3}
          placeholder="e.g. Skyline 3BHK Apartment"
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            id="prop-listing-type"
            label="Listing Type *"
            value={form.listingType}
            onChange={(e) => updateField('listingType', e.target.value)}
          >
            <option value="RENT">Rent</option>
            <option value="SALE">Sale</option>
          </Select>

          <Select
            id="prop-type"
            label="Property Type *"
            value={form.propertyType}
            onChange={(e) => updateField('propertyType', e.target.value)}
          >
            <option value="APARTMENT">Apartment</option>
            <option value="VILLA">Villa</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="PLOT">Plot</option>
          </Select>

          <Select
            id="prop-status"
            label="Status *"
            value={form.status}
            onChange={(e) => updateField('status', e.target.value)}
          >
            <option value="AVAILABLE">Available</option>
            <option value="UNDER_OFFER">Under Offer</option>
            <option value="RENTED">Rented</option>
            <option value="SOLD">Sold</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="prop-city"
            label="City *"
            required
            placeholder="e.g. Mumbai"
            value={form.city}
            onChange={(e) => updateField('city', e.target.value)}
          />
          <Input
            id="prop-locality"
            label="Locality *"
            required
            placeholder="e.g. Bandra West"
            value={form.locality}
            onChange={(e) => updateField('locality', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            id="prop-price"
            label={form.listingType === 'RENT' ? 'Monthly Rent (INR) *' : 'Sale Price (INR) *'}
            type="number"
            min={1}
            required
            value={form.price}
            onChange={(e) => updateField('price', e.target.value)}
          />
          <Input
            id="prop-area"
            label="Area (sq.ft) *"
            type="number"
            min={1}
            required
            value={form.areaSqFt}
            onChange={(e) => updateField('areaSqFt', e.target.value)}
          />
          <Input
            id="prop-bedrooms"
            label="Bedrooms"
            type="number"
            min={0}
            max={20}
            value={form.bedrooms}
            onChange={(e) => updateField('bedrooms', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="prop-agent"
            label="Assigned Agent *"
            required
            placeholder="e.g. Riya Deshmukh"
            value={form.agentName}
            onChange={(e) => updateField('agentName', e.target.value)}
          />
          <Input
            id="prop-owner"
            label="Property Owner *"
            required
            placeholder="e.g. Harish Kulkarni"
            value={form.ownerName}
            onChange={(e) => updateField('ownerName', e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Property'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
