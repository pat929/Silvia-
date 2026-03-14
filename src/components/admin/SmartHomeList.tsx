"use client"

import { useState } from "react"
import { createSmartHomeDevice, updateSmartHomeDevice, deleteSmartHomeDevice } from "@/actions/smartHome"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { InputField, TextareaField, SelectField } from "@/components/ui/FormField"
import { EmptyState } from "@/components/ui/EmptyState"
import { SMART_HOME_TYPES } from "@/lib/constants"
import type { SmartHomeDevice } from "@prisma/client"

interface SmartHomeListProps {
  customerId: string
  devices: SmartHomeDevice[]
}

interface SmartHomeForm {
  type: string
  brand: string
  model: string
  location: string
  notes: string
}

const emptyForm: SmartHomeForm = { type: "hub", brand: "", model: "", location: "", notes: "" }

export function SmartHomeList({ customerId, devices: initialDevices }: SmartHomeListProps) {
  const [devices, setDevices] = useState(initialDevices)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<SmartHomeDevice | null>(null)
  const [form, setForm] = useState<SmartHomeForm>(emptyForm)
  const [loading, setLoading] = useState(false)

  function openCreate() {
    setEditingDevice(null)
    setForm(emptyForm)
    setIsModalOpen(true)
  }

  function openEdit(device: SmartHomeDevice) {
    setEditingDevice(device)
    setForm({
      type: device.type,
      brand: device.brand ?? "",
      model: device.model ?? "",
      location: device.location ?? "",
      notes: device.notes ?? "",
    })
    setIsModalOpen(true)
  }

  async function handleSave() {
    setLoading(true)
    const data = {
      type: form.type,
      brand: form.brand || undefined,
      model: form.model || undefined,
      location: form.location || undefined,
      notes: form.notes || undefined,
    }

    if (editingDevice) {
      await updateSmartHomeDevice(editingDevice.id, data)
      setDevices((prev) =>
        prev.map((d) =>
          d.id === editingDevice.id
            ? {
                ...d,
                type: data.type ?? d.type,
                brand: data.brand ?? null,
                model: data.model ?? null,
                location: data.location ?? null,
                notes: data.notes ?? null,
              }
            : d
        )
      )
    } else {
      await createSmartHomeDevice(customerId, data)
      window.location.reload()
    }

    setLoading(false)
    setIsModalOpen(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this device?")) return
    await deleteSmartHomeDevice(id)
    setDevices((prev) => prev.filter((d) => d.id !== id))
  }

  function field(key: keyof SmartHomeForm) {
    return {
      value: form[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value })),
    }
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openCreate}>+ Add Smart Home Device</Button>
      </div>

      {devices.length === 0 ? (
        <EmptyState title="No smart home devices yet" description="Add hubs, thermostats, cameras, and more." />
      ) : (
        <div className="space-y-2">
          {devices.map((device) => (
            <div key={device.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-sm text-gray-900">
                  {device.brand ? `${device.brand} ${device.model ?? ""}` : device.model ?? device.type}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {device.type}
                  {device.location && ` · ${device.location}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(device)} className="text-xs text-blue-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(device.id)} className="text-xs text-red-500 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDevice ? "Edit Smart Home Device" : "Add Smart Home Device"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <SelectField
            label="Type"
            required
            options={SMART_HOME_TYPES.map((t) => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))}
            {...field("type")}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Brand" placeholder="Nest" {...field("brand")} />
            <InputField label="Model" placeholder="Learning Thermostat" {...field("model")} />
          </div>
          <InputField label="Location in Home" placeholder="Hallway, Backyard…" {...field("location")} />
          <TextareaField label="Notes" rows={2} {...field("notes")} />
        </div>
      </Modal>
    </div>
  )
}
