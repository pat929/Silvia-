"use client"

import { useState } from "react"
import { createDevice, updateDevice, deleteDevice } from "@/actions/devices"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { InputField, TextareaField, SelectField } from "@/components/ui/FormField"
import { EmptyState } from "@/components/ui/EmptyState"
import { DEVICE_CATEGORIES } from "@/lib/constants"
import type { Device } from "@prisma/client"

interface DeviceListProps {
  customerId: string
  devices: Device[]
}

interface DeviceForm {
  name: string
  make: string
  model: string
  serialNumber: string
  purchaseYear: string
  notes: string
  category: string
}

const emptyForm: DeviceForm = {
  name: "",
  make: "",
  model: "",
  serialNumber: "",
  purchaseYear: "",
  notes: "",
  category: "OTHER",
}

export function DeviceList({ customerId, devices: initialDevices }: DeviceListProps) {
  const [devices, setDevices] = useState(initialDevices)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  const [form, setForm] = useState<DeviceForm>(emptyForm)
  const [loading, setLoading] = useState(false)

  function openCreate() {
    setEditingDevice(null)
    setForm(emptyForm)
    setIsModalOpen(true)
  }

  function openEdit(device: Device) {
    setEditingDevice(device)
    setForm({
      name: device.name,
      make: device.make ?? "",
      model: device.model ?? "",
      serialNumber: device.serialNumber ?? "",
      purchaseYear: device.purchaseYear?.toString() ?? "",
      notes: device.notes ?? "",
      category: device.category,
    })
    setIsModalOpen(true)
  }

  async function handleSave() {
    setLoading(true)
    const data = {
      name: form.name,
      make: form.make || undefined,
      model: form.model || undefined,
      serialNumber: form.serialNumber || undefined,
      purchaseYear: form.purchaseYear ? parseInt(form.purchaseYear) : undefined,
      notes: form.notes || undefined,
      category: form.category,
    }

    if (editingDevice) {
      await updateDevice(editingDevice.id, data)
      setDevices((prev) =>
        prev.map((d) =>
          d.id === editingDevice.id
            ? {
                ...d,
                name: data.name,
                make: data.make ?? null,
                model: data.model ?? null,
                serialNumber: data.serialNumber ?? null,
                purchaseYear: data.purchaseYear ?? null,
                notes: data.notes ?? null,
                category: data.category,
              }
            : d
        )
      )
    } else {
      await createDevice(customerId, data)
      window.location.reload()
    }

    setLoading(false)
    setIsModalOpen(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this device?")) return
    await deleteDevice(id)
    setDevices((prev) => prev.filter((d) => d.id !== id))
  }

  function field(key: keyof DeviceForm) {
    return {
      value: form[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value })),
    }
  }

  const categoryGroups = DEVICE_CATEGORIES.map((cat) => ({
    ...cat,
    items: devices.filter((d) => d.category === cat.value),
  })).filter((g) => g.items.length > 0)

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={openCreate}>+ Add Device</Button>
      </div>

      {devices.length === 0 ? (
        <EmptyState
          title="No devices yet"
          description="Add TVs, computers, phones, and more."
        />
      ) : (
        <div className="space-y-4">
          {categoryGroups.map((group) => (
            <div key={group.value}>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                {group.label}
              </h4>
              <div className="space-y-2">
                {group.items.map((device) => (
                  <div
                    key={device.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm text-gray-900">{device.name}</p>
                      <p className="text-xs text-gray-500">
                        {[device.make, device.model].filter(Boolean).join(" ")}
                        {device.serialNumber && ` · S/N: ${device.serialNumber}`}
                        {device.purchaseYear && ` · ${device.purchaseYear}`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(device)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(device.id)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Devices with no matching group (shouldn't happen, but safe) */}
          {devices.filter((d) => !DEVICE_CATEGORIES.find((c) => c.value === d.category)).map((device) => (
            <div key={device.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-sm text-gray-900">{device.name}</p>
                <p className="text-xs text-gray-500">{device.make} {device.model}</p>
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
        title={editingDevice ? "Edit Device" : "Add Device"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={loading || !form.name}>
              {loading ? "Saving…" : "Save"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <InputField label="Name" required placeholder="e.g. Living Room TV" {...field("name")} />
          <SelectField
            label="Category"
            options={DEVICE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
            {...field("category")}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Make / Brand" placeholder="Samsung" {...field("make")} />
            <InputField label="Model" placeholder="QN65Q80C" {...field("model")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Serial Number" placeholder="SN123456" {...field("serialNumber")} />
            <InputField label="Purchase Year" type="number" placeholder="2023" min="2000" max="2030" {...field("purchaseYear")} />
          </div>
          <TextareaField label="Notes" rows={2} placeholder="Any relevant notes…" {...field("notes")} />
        </div>
      </Modal>
    </div>
  )
}
