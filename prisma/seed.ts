import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import bcrypt from "bcryptjs"

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" })
const prisma = new PrismaClient({ adapter })

// All dates from the Event Tracker sheet (Jan–Mar 2026, Client type only)
// Each entry: { date, status }
const COMPLETED = "COMPLETED"
const SCHEDULED = "SCHEDULED"

const clients: Array<{
  name: string
  email: string
  sessions: { date: string; status: string }[]
}> = [
  {
    name: "Nick Danforth",
    email: "nick.danforth@example.com",
    sessions: [
      { date: "2026-01-05", status: COMPLETED },
      { date: "2026-01-12", status: COMPLETED },
      { date: "2026-02-10", status: COMPLETED },
      { date: "2026-02-19", status: COMPLETED },
      { date: "2026-02-27", status: COMPLETED },
    ],
  },
  {
    name: "Lynda Fairbanks",
    email: "lynda.fairbanks@example.com",
    sessions: [
      { date: "2026-01-12", status: COMPLETED },
      { date: "2026-02-27", status: COMPLETED },
    ],
  },
  {
    name: "Betty Zep",
    email: "betty.zep@example.com",
    sessions: [
      { date: "2026-02-11", status: COMPLETED },
    ],
  },
  {
    name: "Rinda Burley",
    email: "rinda.burley@example.com",
    sessions: [
      { date: "2026-02-10", status: COMPLETED },
      { date: "2026-03-10", status: COMPLETED },
      { date: "2026-03-13", status: COMPLETED },
    ],
  },
  {
    name: "Dick Boden",
    email: "dick.boden@example.com",
    sessions: [
      { date: "2026-02-11", status: COMPLETED },
    ],
  },
  {
    name: "Eileen Quirk",
    email: "eileen.quirk@example.com",
    sessions: [
      { date: "2026-02-11", status: COMPLETED },
      { date: "2026-03-03", status: COMPLETED },
      { date: "2026-03-11", status: COMPLETED },
    ],
  },
  {
    name: "Corky Everly",
    email: "corky.everly@example.com",
    sessions: [
      { date: "2026-02-17", status: COMPLETED },
    ],
  },
  {
    name: "Julie Hyde",
    email: "julie.hyde@example.com",
    sessions: [
      { date: "2026-02-19", status: COMPLETED },
    ],
  },
  {
    name: "Paula Dillon",
    email: "paula.dillon@example.com",
    sessions: [
      { date: "2026-02-20", status: COMPLETED },
    ],
  },
  {
    name: "Maragaret Sampson",
    email: "maragaret.sampson@example.com",
    sessions: [
      { date: "2026-02-27", status: COMPLETED },
      { date: "2026-03-05", status: COMPLETED },
    ],
  },
  {
    name: "Nina Danforth",
    email: "nina.danforth@example.com",
    sessions: [
      { date: "2026-02-27", status: COMPLETED },
      { date: "2026-03-06", status: COMPLETED },
    ],
  },
  {
    name: "Heidi Everleigh",
    email: "heidi.everleigh@example.com",
    sessions: [
      { date: "2026-03-03", status: COMPLETED },
    ],
  },
  {
    name: "Pam Boden",
    email: "pam.boden@example.com",
    sessions: [
      { date: "2026-03-04", status: COMPLETED },
    ],
  },
  {
    name: "Eileen Schaubert",
    email: "eileen.schaubert@example.com",
    sessions: [
      { date: "2026-03-06", status: COMPLETED },
      { date: "2026-03-13", status: COMPLETED },
    ],
  },
  {
    name: "Pat Ferguson",
    email: "pat.ferguson@example.com",
    sessions: [
      { date: "2026-03-10", status: COMPLETED },
      { date: "2026-03-11", status: COMPLETED },
    ],
  },
]

async function main() {
  // Remove old placeholder test customers
  for (const email of ["john.doe@example.com", "jane.smith@example.com"]) {
    const old = await prisma.user.findUnique({ where: { email } })
    if (old) await prisma.user.delete({ where: { email } })
  }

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

  const defaultPassword = await bcrypt.hash("welcome123", 12)

  for (const client of clients) {
    // Create user if not exists
    let user = await prisma.user.findUnique({ where: { email: client.email } })
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: client.email,
          name: client.name,
          passwordHash: defaultPassword,
          role: "CUSTOMER",
        },
      })
    }

    // Create customer profile if not exists
    let customer = await prisma.customer.findUnique({ where: { userId: user.id } })
    if (!customer) {
      customer = await prisma.customer.create({
        data: { userId: user.id },
      })
    }

    // Add service records (skip if already have records for this customer)
    const existingRecords = await prisma.serviceRecord.count({
      where: { customerId: customer.id },
    })
    if (existingRecords === 0) {
      await prisma.serviceRecord.createMany({
        data: client.sessions.map((s) => ({
          customerId: customer!.id,
          date: new Date(s.date),
          serviceType: "Client Session",
          status: s.status,
        })),
      })
    }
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

## 5GHz Band

**Best for:** Streaming, video calls, computers close to the router

- Shorter range, blocked more by walls
- Much faster speeds (up to ~1 Gbps+)
- Less congested

## Quick Guide

| Use Case | Recommended Band |
|----------|-----------------|
| Streaming 4K video | 5GHz |
| Smart thermostat | 2.4GHz |
| Video calls | 5GHz |
| Security cameras | 2.4GHz |
| Smart lights | 2.4GHz |

## Tip: Name Your Networks Differently

Name your networks \`Home-5G\` and \`Home-2.4G\` so you can easily connect each device to the right band.`,
          category: "Tips & Tricks",
          tags: JSON.stringify(["wifi", "networking", "speed"]),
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
          title: "Setting Up Your Smart Home Hub",
          content: `# Setting Up Your Smart Home Hub

A smart home hub is the brain of your connected home. Here's how to get started.

## Choosing a Hub

Popular options:
- **Amazon Echo (Alexa)** — Best for Amazon ecosystem, wide device support
- **Google Nest Hub** — Best for Google services users
- **Apple HomePod** — Best for iPhone/Mac users (HomeKit)

## Basic Setup Steps

1. Place hub centrally in your home for best coverage
2. Download the companion app (Alexa, Google Home, etc.)
3. Create/sign in to your account
4. Follow in-app setup for the hub
5. Add devices one at a time using the "Add Device" flow

## Common Issues

**Device won't connect:** Make sure you're on 2.4GHz, not 5GHz
**Hub not found:** Place hub and phone on same network during setup
**Slow response:** Hub may be too far from router — consider a WiFi extender`,
          category: "How-To Guides",
          tags: JSON.stringify(["smart home", "hub", "alexa", "setup"]),
          published: true,
        },
      ],
    })
  }

  console.log("✅ Seed complete")
  console.log("   Admin:    admin@silvia.local / admin123")
  console.log("   Clients:  <first>.<last>@example.com / welcome123")
  console.log(`   ${clients.length} clients seeded with session history`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
