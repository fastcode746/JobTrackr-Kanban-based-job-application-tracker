import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import useAppStore from '../../store/useAppStore'
import { useCreateApplication, useUpdateApplication } from '../../hooks/useApplications'
import { COLUMNS } from '../../lib/columns'
import LoadingSpinner from '../shared/LoadingSpinner'

const today = format(new Date(), 'yyyy-MM-dd')

function Field({ label, error, required, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default function ApplicationModal() {
  const isModalOpen = useAppStore((s) => s.isModalOpen)
  const editingApp = useAppStore((s) => s.editingApp)
  const closeModal = useAppStore((s) => s.closeModal)

  const createApplication = useCreateApplication()
  const updateApplication = useUpdateApplication()

  const isEditing = editingApp && editingApp.id

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      company: '',
      role: '',
      status: 'saved',
      location: '',
      salary_min: '',
      salary_max: '',
      job_url: '',
      applied_date: today,
      follow_up_date: '',
      contact_name: '',
      notes: '',
    },
  })

  // Close on ESC
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeModal() }
    if (isModalOpen) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isModalOpen, closeModal])

  useEffect(() => {
    if (isModalOpen) {
      if (isEditing) {
        reset({
          company: editingApp.company || '',
          role: editingApp.role || '',
          status: editingApp.status || 'saved',
          location: editingApp.location || '',
          salary_min: editingApp.salary_min || '',
          salary_max: editingApp.salary_max || '',
          job_url: editingApp.job_url || '',
          applied_date: editingApp.applied_date || today,
          follow_up_date: editingApp.follow_up_date || '',
          contact_name: editingApp.contact_name || '',
          notes: editingApp.notes || '',
        })
      } else {
        reset({
          company: '',
          role: '',
          status: editingApp?.status || 'saved',
          location: '',
          salary_min: '',
          salary_max: '',
          job_url: '',
          applied_date: today,
          follow_up_date: '',
          contact_name: '',
          notes: '',
        })
      }
    }
  }, [isModalOpen, isEditing, editingApp, reset])

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      salary_min: values.salary_min ? Number(values.salary_min) : null,
      salary_max: values.salary_max ? Number(values.salary_max) : null,
      follow_up_date: values.follow_up_date || null,
      applied_date: values.applied_date || null,
    }

    try {
      if (isEditing) {
        await updateApplication.mutateAsync({ id: editingApp.id, ...payload })
      } else {
        await createApplication.mutateAsync(payload)
      }
      closeModal()
    } catch (err) {
      console.error('Save application error:', err)
    }
  }

  if (!isModalOpen) return null

  const inputClass = 'w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40" onClick={closeModal} />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Application' : 'Add Application'}
          </h2>
          <button
            onClick={closeModal}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="overflow-y-auto p-5 flex flex-col gap-4"
          noValidate
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Field label="Company Name" required error={errors.company?.message}>
                <input
                  type="text"
                  {...register('company', { required: 'Company is required' })}
                  className={inputClass}
                  placeholder="e.g. Google"
                />
              </Field>
            </div>

            <div className="col-span-2">
              <Field label="Role / Job Title" required error={errors.role?.message}>
                <input
                  type="text"
                  {...register('role', { required: 'Role is required' })}
                  className={inputClass}
                  placeholder="e.g. Software Engineer"
                />
              </Field>
            </div>

            <Field label="Status" error={errors.status?.message}>
              <select {...register('status')} className={inputClass}>
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>{col.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Location" error={errors.location?.message}>
              <input
                type="text"
                {...register('location')}
                className={inputClass}
                placeholder="e.g. Remote, New York"
              />
            </Field>

            <Field label="Salary Min" error={errors.salary_min?.message}>
              <input
                type="number"
                {...register('salary_min', { min: { value: 0, message: 'Must be positive' } })}
                className={inputClass}
                placeholder="e.g. 80000"
              />
            </Field>

            <Field label="Salary Max" error={errors.salary_max?.message}>
              <input
                type="number"
                {...register('salary_max', { min: { value: 0, message: 'Must be positive' } })}
                className={inputClass}
                placeholder="e.g. 120000"
              />
            </Field>

            <div className="col-span-2">
              <Field label="Job URL" error={errors.job_url?.message}>
                <input
                  type="url"
                  {...register('job_url', {
                    validate: (v) =>
                      !v || /^https?:\/\/.+/.test(v) || 'Enter a valid URL (start with http/https)',
                  })}
                  className={inputClass}
                  placeholder="https://..."
                />
              </Field>
            </div>

            <Field label="Applied Date" error={errors.applied_date?.message}>
              <input type="date" {...register('applied_date')} className={inputClass} />
            </Field>

            <Field label="Follow-up Date" error={errors.follow_up_date?.message}>
              <input type="date" {...register('follow_up_date')} className={inputClass} />
            </Field>

            <div className="col-span-2">
              <Field label="Contact Name" error={errors.contact_name?.message}>
                <input
                  type="text"
                  {...register('contact_name')}
                  className={inputClass}
                  placeholder="e.g. Jane Doe (Recruiter)"
                />
              </Field>
            </div>

            <div className="col-span-2">
              <Field label="Notes" error={errors.notes?.message}>
                <textarea
                  {...register('notes')}
                  className={`${inputClass} resize-none`}
                  rows={3}
                  placeholder="Add any notes about this application..."
                />
              </Field>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: '#0F6E56' }}
            >
              {isSubmitting && <LoadingSpinner size="sm" className="text-white" />}
              Save Application
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
