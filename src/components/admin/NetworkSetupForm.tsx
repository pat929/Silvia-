"use client"

import { useState } from "react"
import { upsertNetworkSetup } from "@/actions/network"
import { Button } from "@/components/ui/Button"
import { InputField, TextareaField } from "@/components/ui/FormField"
import { parseJsonField } from "@/lib/utils"
import type { NetworkSetup } from "@prisma/client"

interface NetworkSetupFormProps {
  customerId: string
  networkSetup: NetworkSetup | null
}

interface WifiNetwork {
  name: string
  band: string
}

export function NetworkSetupForm({ customerId, networkSetup }: NetworkSetupFormProps) {
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isp, setIsp] = useState(networkSetup?.isp ?? "")
  const [routerMake, setRouterMake] = useState(networkSetup?.routerMake ?? "")
  const [routerModel, setRouterModel] = useState(networkSetup?.routerModel ?? "")
  const [notes, setNotes] = useState(networkSetup?.notes ?? "")
  const [wifiNetworks, setWifiNetworks] = useState<WifiNetwork[]>(
    parseJsonField<WifiNetwork[]>(networkSetup?.wifiNetworks, [])
  )

  async function handleSave() {
    setLoading(true)
    await upsertNetworkSetup(customerId, {
      isp: isp || undefined,
      routerMake: routerMake || undefined,
      routerModel: routerModel || undefined,
      wifiNetworks,
      notes: notes || undefined,
    })
    setLoading(false)
    setEditing(false)
  }

  function addWifi() {
    setWifiNetworks((prev) => [...prev, { name: "", band: "5GHz" }])
  }

  function updateWifi(index: number, field: keyof WifiNetwork, value: string) {
    setWifiNetworks((prev) => prev.map((w, i) => (i === index ? { ...w, [field]: value } : w)))
  }

  function removeWifi(index: number) {
    setWifiNetworks((prev) => prev.filter((_, i) => i !== index))
  }

  if (!editing) {
    return (
      <div>
        <div className="flex justify-end mb-4">
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            {networkSetup ? "Edit Network Setup" : "Add Network Setup"}
          </Button>
        </div>

        {!networkSetup ? (
          <p className="text-sm text-gray-500">No network setup recorded.</p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">ISP</p>
                <p className="text-sm text-gray-900 mt-0.5">{networkSetup.isp ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Router Make</p>
                <p className="text-sm text-gray-900 mt-0.5">{networkSetup.routerMake ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Router Model</p>
                <p className="text-sm text-gray-900 mt-0.5">{networkSetup.routerModel ?? "—"}</p>
              </div>
            </div>

            {wifiNetworks.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold mb-1">WiFi Networks</p>
                <div className="space-y-1">
                  {wifiNetworks.map((w, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-gray-900">{w.name}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-500">{w.band}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {networkSetup.notes && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Notes</p>
                <p className="text-sm text-gray-900 mt-0.5">{networkSetup.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <InputField label="ISP" value={isp} onChange={(e) => setIsp(e.target.value)} placeholder="Comcast" />
        <InputField label="Router Make" value={routerMake} onChange={(e) => setRouterMake(e.target.value)} placeholder="Netgear" />
        <InputField label="Router Model" value={routerModel} onChange={(e) => setRouterModel(e.target.value)} placeholder="Orbi RBK863S" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">WiFi Networks</label>
          <button onClick={addWifi} className="text-xs text-blue-600 hover:underline">+ Add network</button>
        </div>
        <div className="space-y-2">
          {wifiNetworks.map((w, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                value={w.name}
                onChange={(e) => updateWifi(i, "name", e.target.value)}
                placeholder="Network name"
                className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <select
                value={w.band}
                onChange={(e) => updateWifi(i, "band", e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option>2.4GHz</option>
                <option>5GHz</option>
                <option>6GHz</option>
              </select>
              <button onClick={() => removeWifi(i)} className="text-red-500 hover:text-red-700 text-sm px-1">×</button>
            </div>
          ))}
        </div>
      </div>

      <TextareaField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Any relevant notes…" />

      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={loading}>{loading ? "Saving…" : "Save"}</Button>
        <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
      </div>
    </div>
  )
}
