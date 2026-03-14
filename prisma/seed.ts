import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import bcrypt from "bcryptjs"

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Admin user
  const adminHash = await bcrypt.hash("admin123", 12)
  await prisma.user.upsert({
    where: { email: "admin@silvia.local" },
    update: {},
    create: {
      email: "admin@silvia.local",
      name: "Admin User",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  })

  // Customer 1: John Doe
  const customer1Hash = await bcrypt.hash("customer123", 12)
  const user1 = await prisma.user.upsert({
    where: { email: "john.doe@example.com" },
    update: {},
    create: {
      email: "john.doe@example.com",
      name: "John Doe",
      phone: "555-0101",
      passwordHash: customer1Hash,
      role: "CUSTOMER",
    },
  })

  let john = await prisma.customer.findUnique({ where: { userId: user1.id } })
  if (!john) {
    john = await prisma.customer.create({
      data: {
        userId: user1.id,
        address: "123 Main St, Springfield",
        notes: "Prefers afternoon appointments",
      },
    })

    await prisma.device.createMany({
      data: [
        {
          customerId: john.id,
          name: "Living Room TV",
          make: "Samsung",
          model: "QN65Q80C",
          purchaseYear: 2022,
          category: "TV",
        },
        {
          customerId: john.id,
          name: "MacBook Pro",
          make: "Apple",
          model: 'MacBook Pro 14"',
          purchaseYear: 2023,
          category: "COMPUTER",
        },
        {
          customerId: john.id,
          name: "iPhone 15",
          make: "Apple",
          model: "iPhone 15 Pro",
          purchaseYear: 2023,
          category: "PHONE",
        },
      ],
    })

    await prisma.smartHomeDevice.createMany({
      data: [
        {
          customerId: john.id,
          type: "thermostat",
          brand: "Nest",
          model: "Learning Thermostat",
          location: "Hallway",
        },
        {
          customerId: john.id,
          type: "doorbell",
          brand: "Ring",
          model: "Video Doorbell Pro 2",
          location: "Front Door",
        },
        {
          customerId: john.id,
          type: "camera",
          brand: "Arlo",
          model: "Pro 4",
          location: "Backyard",
        },
      ],
    })

    await prisma.networkSetup.create({
      data: {
        customerId: john.id,
        isp: "Comcast Xfinity",
        routerMake: "Netgear",
        routerModel: "Orbi RBK863S",
        wifiNetworks: JSON.stringify([
          { name: "Doe-Home-5G", band: "5GHz" },
          { name: "Doe-Home-2G", band: "2.4GHz" },
          { name: "Doe-IoT", band: "2.4GHz" },
        ]),
        notes: "Mesh system covers 3 floors",
      },
    })

    await prisma.serviceRecord.createMany({
      data: [
        {
          customerId: john.id,
          date: new Date("2025-08-10"),
          serviceType: "Initial Setup",
          technicianName: "Mike T.",
          summary:
            "Completed initial home tech audit. Documented all devices and set up network.",
          status: "COMPLETED",
        },
        {
          customerId: john.id,
          date: new Date("2025-11-15"),
          serviceType: "Network Upgrade",
          technicianName: "Mike T.",
          summary:
            "Installed new Orbi mesh system across all 3 floors. Configured all smart home devices on new network.",
          status: "COMPLETED",
        },
        {
          customerId: john.id,
          date: new Date("2026-03-20"),
          serviceType: "Smart Home Integration",
          technicianName: "Mike T.",
          summary: "Connecting Ring doorbell and Arlo cameras to Alexa ecosystem.",
          status: "SCHEDULED",
        },
      ],
    })

    await prisma.serviceRequest.create({
      data: {
        customerId: john.id,
        description:
          "Living Room TV is not connecting to the home network after recent router upgrade. Shows connected but no internet access.",
        urgency: "MEDIUM",
        status: "PENDING",
        preferredDate: new Date("2026-03-25"),
      },
    })
  }

  // Customer 2: Jane Smith
  const customer2Hash = await bcrypt.hash("customer123", 12)
  const user2 = await prisma.user.upsert({
    where: { email: "jane.smith@example.com" },
    update: {},
    create: {
      email: "jane.smith@example.com",
      name: "Jane Smith",
      phone: "555-0202",
      passwordHash: customer2Hash,
      role: "CUSTOMER",
    },
  })

  let jane = await prisma.customer.findUnique({ where: { userId: user2.id } })
  if (!jane) {
    jane = await prisma.customer.create({
      data: {
        userId: user2.id,
        address: "456 Oak Ave, Shelbyville",
      },
    })

    await prisma.device.createMany({
      data: [
        {
          customerId: jane.id,
          name: "Dell XPS 15",
          make: "Dell",
          model: "XPS 15 9530",
          purchaseYear: 2024,
          category: "COMPUTER",
        },
        {
          customerId: jane.id,
          name: "iPad Pro",
          make: "Apple",
          model: "iPad Pro 12.9\"",
          purchaseYear: 2023,
          category: "TABLET",
        },
      ],
    })

    await prisma.serviceRecord.create({
      data: {
        customerId: jane.id,
        date: new Date("2026-02-05"),
        serviceType: "Device Setup",
        technicianName: "Sarah K.",
        summary: "Set up new Dell XPS laptop and configured email, cloud storage, and security software.",
        status: "COMPLETED",
      },
    })
  }

  // Resource articles
  const articleCount = await prisma.resourceArticle.count()
  if (articleCount === 0) {
    await prisma.resourceArticle.createMany({
      data: [
        {
          title: "How to Restart Your Router Properly",
          content: `# How to Restart Your Router Properly

A simple router restart can resolve most connectivity issues. Here's how to do it correctly.

## Why Proper Restart Matters

Simply unplugging your router isn't always enough. A full power cycle — waiting 30 seconds — clears the router's memory and forces it to re-establish connections with your ISP.

## Steps

1. **Unplug the power cable** from the back of your router (and modem, if separate)
2. **Wait 30 seconds** — this allows capacitors to fully discharge
3. **Plug in the modem first** (if separate from router), wait 60 seconds for it to sync
4. **Plug in the router**, wait another 60 seconds
5. **Test your connection** on a device

## When to Restart vs. Factory Reset

- **Restart**: Temporary connectivity issues, slow speeds, devices not connecting
- **Factory Reset**: Persistent issues after multiple restarts, forgotten admin password, selling the device

> **Tip:** If you need to factory reset, make sure you have your ISP credentials and WiFi passwords saved first!`,
          category: "How-To Guides",
          tags: JSON.stringify(["networking", "router", "troubleshooting", "beginner"]),
          published: true,
        },
        {
          title: "Understanding WiFi Bands: 2.4GHz vs 5GHz",
          content: `# Understanding WiFi Bands: 2.4GHz vs 5GHz

Most modern routers broadcast on two frequency bands. Choosing the right one makes a big difference.

## 2.4GHz Band

**Best for:** Smart home devices, devices far from the router, older devices

- Longer range, better at penetrating walls
- Slower speeds (up to ~150 Mbps typical)
- More congested (many devices and neighboring networks use it)
- Used by: smart plugs, thermostats, security cameras, older laptops

## 5GHz Band

**Best for:** Streaming, gaming, computers close to the router

- Shorter range, blocked more by walls
- Much faster speeds (up to ~1 Gbps+)
- Less congested
- Used by: streaming devices, gaming consoles, laptops in the same room

## Quick Guide

| Use Case | Recommended Band |
|----------|-----------------|
| Streaming 4K video | 5GHz |
| Smart thermostat | 2.4GHz |
| Gaming | 5GHz |
| Security cameras | 2.4GHz |
| Video calls | 5GHz |
| Smart lights | 2.4GHz |

## Tip: Name Your Networks Differently

Name your networks \`Home-5G\` and \`Home-2.4G\` so you can easily connect each device to the right band.`,
          category: "Tips & Tricks",
          tags: JSON.stringify(["wifi", "networking", "speed"]),
          published: true,
        },
        {
          title: "Setting Up Your Smart Home Hub",
          content: `# Setting Up Your Smart Home Hub

A smart home hub is the brain of your connected home. Here's how to get started.

## Choosing a Hub

Popular options:
- **Amazon Echo (Alexa)** — Best for Amazon ecosystem, wide device support
- **Google Nest Hub** — Best for Google services users
- **Apple HomePod** — Best for iPhone/Mac users (HomeKit)
- **Samsung SmartThings** — Best for mixing different brands

## Before You Start

- [ ] Stable 2.4GHz WiFi network (most smart devices use 2.4GHz)
- [ ] Smartphone with the hub's app installed
- [ ] List of devices you want to connect

## Basic Setup Steps

1. Place hub centrally in your home for best coverage
2. Download the companion app (Alexa, Google Home, etc.)
3. Create/sign in to your account
4. Follow in-app setup for the hub
5. Add devices one at a time using the "Add Device" flow

## Common Issues

**Device won't connect:** Make sure you're connecting to 2.4GHz, not 5GHz
**Hub not found:** Place hub and phone on same network during setup
**Slow response:** Hub may be too far from router — consider a WiFi extender`,
          category: "How-To Guides",
          tags: JSON.stringify(["smart home", "hub", "alexa", "setup"]),
          published: true,
        },
        {
          title: "Top 5 Router Security Settings You Should Change Today",
          content: `# Top 5 Router Security Settings You Should Change Today

Your router is the gateway to your entire home network. These 5 changes take under 10 minutes and dramatically improve your security.

## 1. Change the Default Admin Password

Every router ships with a default admin password (often "admin" or "password"). Change it immediately.

Access router settings at: 192.168.1.1 or 192.168.0.1

## 2. Update Your Router's Firmware

Manufacturers regularly release security patches. Check your router's admin panel for a "Firmware Update" option.

## 3. Use WPA3 or WPA2 Encryption

In your WiFi settings, ensure encryption is set to WPA3 (preferred) or WPA2. Never use WEP or "Open."

## 4. Create a Guest Network for IoT Devices

Put smart TVs, cameras, and smart plugs on a separate guest network. If one device is compromised, it can't access your computers or phones.

## 5. Disable Remote Management

Unless you specifically need it, turn off "Remote Management" or "Remote Access" in your admin panel. This prevents access from outside your home.`,
          category: "Tips & Tricks",
          tags: JSON.stringify(["security", "router", "privacy"]),
          published: true,
        },
        {
          title: "Draft: Smart TV Buying Guide 2026",
          content: `# Smart TV Buying Guide 2026

*Coming soon — draft in progress*

## What to Look For

- Resolution (4K vs 8K)
- HDR support
- Smart platform (Roku, Google TV, Fire TV, webOS)
- ...`,
          category: "Product Recommendations",
          tags: JSON.stringify(["tv", "buying guide"]),
          published: false,
        },
      ],
    })
  }

  console.log("✅ Seed complete")
  console.log("   Admin: admin@silvia.local / admin123")
  console.log("   Customer: john.doe@example.com / customer123")
  console.log("   Customer: jane.smith@example.com / customer123")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
