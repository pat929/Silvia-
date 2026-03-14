"use client"

import { useState } from "react"
import { createServiceRecord, updateServiceRecord, deleteServiceRecord } from "@/actions/serviceRecords"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { InputField, TextareaField, SelectField } from "@/components/ui/FormField"
import { ServiceStatusBadge } from "@/components/ui/Badge"
import { EmptyState } from "@/components/ui/EmptyState"
import { formatDate } from "@/lib/utils"
import { SERVICE_STATUSES } from "@/lib/constants"
import type { ServiceRecord } from "@prisma/client"

interface ServiceTimelineProps {
  customerId: string
  records: ServiceRecord[]
}

interface RecordForm {
  date: string
  serviceType: string
  technicianName: string
  summary: string
  status: string
}

const emptyForm: RecordForm = {
  date: new Date().toISOString().split("T")[0],
  serviceType: "",
  technicianName: "",
  summary: "",
  status: "SCHEDULED",
}

export function ServiceTimeline({ customerId, records: initialRecords }: ServiceTimelineProps) {
  const [records, setRecords] = useState(initialRecords)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ServiceRecord | null>(null)
  const [form, setForm] = useState<RecordForm>(emptyForm)
  const [loading, setLoading] = useState(false)

  function openCreate() {
    setEditingRecord(null)
    setForm(emptyForm)
    setIsModalOpen(true)
  }

  function openEdit(record: ServiceRecord) {
    setEditingRecord(record)
    setForm({
      date: new Date(record.date).toISOString().split("T")[0],
      serviceType: record.serviceType,
      technicianName: record.technicianName ?? "",
      summary: record.summary ?? "",
      status: record.status,
    })
    setIsModalOpen(true)
  }

  async function handleSave() {
    setLoading(true)
    const data = {
      date: new Date(form.date),
      serviceType: form.serviceType,
      technicianName: form.technicianName || undefined,
      summary: form.summary || undefined,
      status: form.status,
    }

    if (editingRecord) {
      await updateServiceRecord(editingRecord.id, data)
      setRecords((prev) =>
        prev
          .map((r) =>
            r.id === editingRecord.id
              ? {
                  ...r,
                  date: data.date ?? r.date,
                  serviceType: data.serviceType ?? r.serviceType,
                  technicianName: data.technicianName ?? null,
                  summary: data.summary ?? null,
                  status: data.status ?? r.status,
                }
              : r
          )
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      )
    } else {
      await createServiceRecord(customerId, data)
      window.location.reload()
    }

    setLoading(false)
    setIsModalOpen(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this service record?")) return
    await deleteServiceRecord(id)
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }

  function field(key: keyof RecordForm) {
    return {
      value: form[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value })),
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Service History</h3>
        <Button size="sm" onClick={openCreate}>+ Add Record</Button>
      </div>

      {records.length === 0 ? (
        <EmptyState title="No service records yet" description="Add a record when a service visit is completed or scheduled." />
      ) : (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
          <ul className="space-y-4">
            {records.map((record) => (
              <li key={record.id} className="relative pl-10">
                <div className="absolute left-2 top-3 w-4 h-4 rounded-full border-2 border-white bg-blue-500" />
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-gray-900">{record.serviceType}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatDate(record.date)}
                        {record.technicianName && ` · ${record.technicianName}`}
                      </p>
                      {record.summary && (
                        <p className="text-sm text-gray-600 mt-2">{record.summary}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <ServiceStatusBadge status={record.status} />
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(record)} className="text-xs text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => handleDelete(record.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRecord ? "Edit Service Record" : "Add Service Record"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={loading || !form.serviceType}>
              {loading ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <InputField label="Date" type="date" required {...field("date")} />
          <InputField label="Service Type" required placeholder="Network Setup, Device Install…" {...field("serviceType")} />
          <InputField label="Technician Name" placeholder="Mike T." {...field("technicianName")} />
          <SelectField
            label="Status"
            options={SERVICE_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
            {...field("status")}
          />
          <TextareaField label="Summary / Notes" rows={3} placeholder="What was done…" {...field("summary")} />
        </div>
      </Modal>
    </div>
  )
}
