"use client"

import { useState } from "react"
import { DeviceList } from "./DeviceList"
import { SmartHomeList } from "./SmartHomeList"
import { NetworkSetupForm } from "./NetworkSetupForm"
import type { Device, SmartHomeDevice, NetworkSetup } from "@prisma/client"

interface TechProfileTabsProps {
  customerId: string
  devices: Device[]
  smartHomeDevices: SmartHomeDevice[]
  networkSetup: NetworkSetup | null
}

const TABS = ["Devices", "Smart Home", "Network"] as const
type Tab = (typeof TABS)[number]

export function TechProfileTabs({
  customerId,
  devices,
  smartHomeDevices,
  networkSetup,
}: TechProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Devices")

  return (
    <div>
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors -mb-px border-b-2 ${
              activeTab === tab
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
            <span className="ml-1.5 text-xs text-gray-400">
              {tab === "Devices" && `(${devices.length})`}
              {tab === "Smart Home" && `(${smartHomeDevices.length})`}
              {tab === "Network" && (networkSetup ? "✓" : "")}
            </span>
          </button>
        ))}
      </div>

      {activeTab === "Devices" && (
        <DeviceList customerId={customerId} devices={devices} />
      )}
      {activeTab === "Smart Home" && (
        <SmartHomeList customerId={customerId} devices={smartHomeDevices} />
      )}
      {activeTab === "Network" && (
        <NetworkSetupForm customerId={customerId} networkSetup={networkSetup} />
      )}
    </div>
  )
}
