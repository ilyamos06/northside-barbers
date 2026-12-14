import { useState } from 'react'
import type { FormEvent } from 'react'
import { useApp } from '../../store/AppContext'
import type { Category, Service } from '../../types'
import { categoryNames, createId, formatDuration, formatPrice, toDateString } from '../../utils/format'
import { hasErrors, sanitize, validateService } from '../../utils/validation'
import type { FormErrors, ServiceForm } from '../../utils/validation'
import AdminNav from '../../components/AdminNav'

const emptyForm: ServiceForm = { name: '', category: '', price: '', duration: '30', description: '' }
const durations = [15, 30, 45, 60, 75, 90, 120]

export default function AdminServices() {
  const { state, dispatch } = useApp()
  const [form, setForm] = useState<ServiceForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [errors, setErrors] = useState<FormErrors<ServiceForm>>({})
  const [message, setMessage] = useState('')

  function update(field: keyof ServiceForm, value: string) {
    setForm({ ...form, [field]: value })
  }

  function startEdit(service: Service) {
    setEditingId(service.id)
    setForm({
      name: service.name,
      category: service.category,
      price: String(service.price),
      duration: String(service.duration),
      description: service.description,
    })
    setErrors({})
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
    setErrors({})
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = validateService(form, state.services, editingId)
    setErrors(result)
    if (hasErrors(result)) return

    const service: Service = {
      id: editingId ?? createId(),
      name: sanitize(form.name),
      category: form.category as Category,
      price: Number(form.price),
      duration: Number(form.duration),
      description: sanitize(form.description),
    }

    if (editingId) {
      dispatch({ type: 'UPDATE_SERVICE', service })
      setMessage(`${service.name} was updated`)
    } else {
      dispatch({ type: 'ADD_SERVICE', service })
      setMessage(`${service.name} was added`)
    }
    cancelEdit()
  }

  function remove(service: Service) {
    const today = toDateString(new Date())
    const hasUpcoming = state.bookings.some(
      (b) => b.serviceId === service.id && b.status === 'booked' && b.date >= today,
    )
    if (hasUpcoming) {
      alert('This service has upcoming bookings, it cannot be deleted.')
      return
    }
    if (window.confirm(`Delete ${service.name}?`)) {
      dispatch({ type: 'DELETE_SERVICE', id: service.id })
      if (editingId === service.id) cancelEdit()
    }
  }

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-6">Admin</h1>
      <AdminNav />

      <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
        <form onSubmit={handleSubmit} noValidate className="h-fit space-y-4 rounded bg-white p-6 ring-1 ring-stone-200">
          <h2 className="font-semibold">{editingId ? 'Edit service' : 'New service'}</h2>

          <div>
            <label htmlFor="s-name" className="label">Name</label>
            <input
              id="s-name"
              className={`input ${errors.name ? 'input-error' : ''}`}
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              maxLength={40}
            />
            {errors.name && <p className="error-text">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="s-category" className="label">Category</label>
            <select
              id="s-category"
              className={`input ${errors.category ? 'input-error' : ''}`}
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
            >
              <option value="">Choose</option>
              {Object.entries(categoryNames).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
            {errors.category && <p className="error-text">{errors.category}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="s-price" className="label">Price (Kč)</label>
              <input
                id="s-price"
                type="number"
                min={100}
                max={5000}
                step={10}
                className={`input ${errors.price ? 'input-error' : ''}`}
                value={form.price}
                onChange={(e) => update('price', e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="s-duration" className="label">Duration</label>
              <select
                id="s-duration"
                className={`input ${errors.duration ? 'input-error' : ''}`}
                value={form.duration}
                onChange={(e) => update('duration', e.target.value)}
              >
                {durations.map((d) => (
                  <option key={d} value={d}>{formatDuration(d)}</option>
                ))}
              </select>
            </div>
          </div>
          {errors.price && <p className="error-text">{errors.price}</p>}
          {errors.duration && <p className="error-text">{errors.duration}</p>}

          <div>
            <label htmlFor="s-description" className="label">Description</label>
            <textarea
              id="s-description"
              rows={2}
              className={`input ${errors.description ? 'input-error' : ''}`}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
            {errors.description && <p className="error-text">{errors.description}</p>}
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary">
              {editingId ? 'Save' : 'Add service'}
            </button>
            {editingId && (
              <button type="button" className="btn-outline" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
          {message && <p className="text-sm text-green-700">{message}</p>}
        </form>

        <div className="overflow-x-auto rounded bg-white ring-1 ring-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-100 text-stone-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {state.services.map((s) => (
                <tr key={s.id} className={`border-t border-stone-100 ${editingId === s.id ? 'bg-amber-50' : ''}`}>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">{categoryNames[s.category]}</td>
                  <td className="px-4 py-3">{formatPrice(s.price)}</td>
                  <td className="px-4 py-3">{formatDuration(s.duration)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="mr-3 text-amber-700 hover:underline" onClick={() => startEdit(s)}>
                      Edit
                    </button>
                    <button className="text-red-600 hover:underline" onClick={() => remove(s)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
