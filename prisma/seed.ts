/**
 * Demo seed — safe to re-run: removes prior `[demo]` / `demo-*` rows for the target user, then recreates.
 *
 * Usage:
 *   npx prisma db seed
 *
 * User resolution (first match wins):
 *   1. SEED_USER_EMAIL — must exist as User.email (sign in with Google once).
 *   2. Else first User in DB (oldest createdAt).
 *   3. Else SEED_CREATE_USER=1 creates `seed-operator@demo.phishynext.local`.
 *
 * Sending profiles default to Resend’s sandbox `From` (no DNS verification).
 * Override with SEED_RESEND_FROM_EMAIL / SEED_RESEND_FROM_NAME for your verified domain.
 */

import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const DEMO_NAME_PREFIX = "[demo] ";
const DEMO_SLUG_PREFIX = "demo-";

/** Verified sending domain (override with SEED_RESEND_FROM_EMAIL). */
const SEED_DOMAIN = "teja.live";
const SEED_FROM_EMAIL =
  process.env.SEED_RESEND_FROM_EMAIL?.trim().toLowerCase() || `noreply@${SEED_DOMAIN}`;
const SEED_FROM_NAME_PRIMARY =
  process.env.SEED_RESEND_FROM_NAME?.trim() || "Security Awareness";
const SEED_FROM_NAME_SECONDARY =
  process.env.SEED_RESEND_FROM_NAME_2?.trim() || "IT Notifications";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "",
  }),
});

async function resolveUser() {
  const email = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
  if (email) {
    const u = await prisma.user.findFirst({ where: { email } });
    if (u) return u;
    console.warn(`SEED_USER_EMAIL=${email} not found — falling back.`);
  }

  let user = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (user) return user;

  const allowCreate = process.env.SEED_CREATE_USER === "1" || process.env.SEED_CREATE_USER === "true";
  if (!allowCreate) {
    throw new Error(
      "No users in database. Sign in once with Google, then run seed again, or set SEED_CREATE_USER=1 to create a standalone demo user."
    );
  }

  user = await prisma.user.create({
    data: {
      email: "seed-operator@demo.phishynext.local",
      name: "Seed operator",
    },
  });
  console.log("Created demo user — sign-in data is not linked to OAuth; use a real Google login for app UI, or set SEED_USER_EMAIL.");
  return user;
}

async function wipeDemoArtifacts(userId: string) {
  await prisma.campaign.deleteMany({
    where: { userId, name: { startsWith: DEMO_NAME_PREFIX } },
  });
  await prisma.emailTemplate.deleteMany({
    where: { userId, name: { startsWith: DEMO_NAME_PREFIX } },
  });
  await prisma.landingPage.deleteMany({
    where: { userId, slug: { startsWith: DEMO_SLUG_PREFIX } },
  });
  await prisma.sendingProfile.deleteMany({
    where: { userId, name: { startsWith: DEMO_NAME_PREFIX } },
  });
  await prisma.targetGroup.deleteMany({
    where: { userId, name: { startsWith: DEMO_NAME_PREFIX } },
  });
}

async function main() {
  if (!process.env.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL is not set.");
  }

  const user = await resolveUser();
  const userId = user.id;

  console.log(`Seeding demo data for user ${user.email ?? user.id} …`);
  await wipeDemoArtifacts(userId);

  const insertedTemplates = await prisma.emailTemplate.createMany({
    data: [
      {
        userId,
        name: `${DEMO_NAME_PREFIX}IT password reset`,
        subject: "Action required: password review for {{email}}",
        category: "credential",
        description: "Awareness drill template — replace links in production sends.",
        htmlBody: `<p>Hi {{firstName}},</p>
<p>This is a <strong>sanctioned security simulation</strong>. If this were a real attack, it might ask you to reset credentials.</p>
<p><a href="{{trackingUrl}}">Open simulated action</a></p>
<p>If you have questions, contact your security team.</p>`,
      },
      {
        userId,
        name: `${DEMO_NAME_PREFIX}Invoice payment reminder`,
        subject: "Invoice #INV-4892 — please confirm",
        category: "social",
        description: "Finance-themed drill.",
        htmlBody: `<p>Hello {{firstName}},</p>
<p>We need confirmation on an invoice tied to your department.</p>
<p><a href="{{trackingUrl}}">View simulated invoice portal</a></p>
<p>This message is part of security awareness training.</p>`,
      },
      {
        userId,
        name: `${DEMO_NAME_PREFIX}Shared document`,
        subject: "Document shared: Q2_Readiness.pdf",
        category: "malware",
        description: "Attachment-style narrative without a real attachment.",
        htmlBody: `<p>Hi {{firstName}},</p>
<p>A colleague shared a document for your review.</p>
<p><a href="{{trackingUrl}}">Open simulated document link</a></p>`,
      },
      {
        userId,
        name: `${DEMO_NAME_PREFIX}HR benefits enrollment`,
        subject: "Open enrollment ends Friday",
        category: "credential",
        description: "HR-themed drill.",
        htmlBody: `<p>{{firstName}},</p>
<p>Open enrollment closes soon. Review your selections in the simulated portal.</p>
<p><a href="{{trackingUrl}}">Continue to simulated HR portal</a></p>`,
      },
    ],
  });

  const templateRows = await prisma.emailTemplate.findMany({
    where: { userId, name: { startsWith: DEMO_NAME_PREFIX } },
    orderBy: { name: "asc" },
  });

  const landingPages = await prisma.$transaction([
    prisma.landingPage.create({
      data: {
        userId,
        name: `${DEMO_NAME_PREFIX}Training safe landing`,
        slug: `${DEMO_SLUG_PREFIX}training-safe`,
        redirectUrl: `https://${SEED_DOMAIN}/`,
        htmlContent: "<html><body><p>This was a simulation. Thanks for participating.</p></body></html>",
        capturesCredentials: false,
      },
    }),
    prisma.landingPage.create({
      data: {
        userId,
        name: `${DEMO_NAME_PREFIX}Sign-in style page`,
        slug: `${DEMO_SLUG_PREFIX}signin-style`,
        redirectUrl: `https://${SEED_DOMAIN}/`,
        htmlContent: null,
        capturesCredentials: true,
      },
    }),
    prisma.landingPage.create({
      data: {
        userId,
        name: `${DEMO_NAME_PREFIX}Vendor portal`,
        slug: `${DEMO_SLUG_PREFIX}vendor-portal`,
        redirectUrl: `https://${SEED_DOMAIN}/`,
        capturesCredentials: true,
      },
    }),
  ]);

  console.log(
    `Demo sending profiles will use From: "${SEED_FROM_NAME_PRIMARY}" <${SEED_FROM_EMAIL}> (override with SEED_RESEND_* env vars).`
  );

  const profiles = await prisma.$transaction([
    prisma.sendingProfile.create({
      data: {
        userId,
        name: `${DEMO_NAME_PREFIX}Notices mailbox`,
        fromName: SEED_FROM_NAME_PRIMARY,
        fromEmail: SEED_FROM_EMAIL,
        replyTo: process.env.SEED_RESEND_REPLY_TO?.trim() || null,
        verified: true,
      },
    }),
    prisma.sendingProfile.create({
      data: {
        userId,
        name: `${DEMO_NAME_PREFIX}IT alerts`,
        fromName: SEED_FROM_NAME_SECONDARY,
        fromEmail: SEED_FROM_EMAIL,
        verified: true,
      },
    }),
  ]);

  const groupEng = await prisma.targetGroup.create({
    data: {
      userId,
      name: `${DEMO_NAME_PREFIX}Engineering pilots`,
      department: "Engineering",
    },
  });

  const groupLeads = await prisma.targetGroup.create({
    data: {
      userId,
      name: `${DEMO_NAME_PREFIX}Leadership`,
      department: "Executive",
    },
  });

  await prisma.target.createMany({
    data: [
      {
        userId,
        groupId: groupEng.id,
        email: "alex.nelson.demo@invalid.local",
        firstName: "Alex",
        lastName: "Nelson",
        department: "Platform",
      },
      {
        userId,
        groupId: groupEng.id,
        email: "jamie.rivera.demo@invalid.local",
        firstName: "Jamie",
        lastName: "Rivera",
        department: "Applications",
      },
      {
        userId,
        groupId: groupEng.id,
        email: "sam.okonkwo.demo@invalid.local",
        firstName: "Sam",
        lastName: "Okonkwo",
        department: "Infrastructure",
      },
      {
        userId,
        groupId: groupLeads.id,
        email: "taylor.morgan.demo@invalid.local",
        firstName: "Taylor",
        lastName: "Morgan",
        department: "C-Suite",
      },
      {
        userId,
        groupId: groupLeads.id,
        email: "riley.patel.demo@invalid.local",
        firstName: "Riley",
        lastName: "Patel",
        department: "Finance",
      },
    ],
  });

  const engTargets = await prisma.target.findMany({
    where: { groupId: groupEng.id },
    select: { id: true },
  });
  const leadTargets = await prisma.target.findMany({
    where: { groupId: groupLeads.id },
    select: { id: true },
  });

  if (templateRows.length === 0) {
    throw new Error("Seed failed: templates were not created.");
  }

  const tplPw =
    templateRows.find((t) => /password/i.test(t.name)) ?? templateRows[0];
  const tplInvoice =
    templateRows.find((t) => /invoice/i.test(t.name)) ?? templateRows[1] ?? templateRows[0];
  const landTraining = landingPages[0];
  const landSignin = landingPages[1];
  const profilePrimary = profiles[0];

  const campaignDraft = await prisma.campaign.create({
    data: {
      userId,
      name: `${DEMO_NAME_PREFIX}June pilot — password reset`,
      type: "phish",
      status: "draft",
      templateId: tplPw.id,
      groupId: groupEng.id,
      landingPageId: landTraining.id,
      sendingProfileId: profilePrimary.id,
      launchAt: null,
    },
  });

  await prisma.campaignRecipient.createMany({
    data: engTargets.map((t) => ({
      campaignId: campaignDraft.id,
      targetId: t.id,
    })),
  });

  const campaignScheduled = await prisma.campaign.create({
    data: {
      userId,
      name: `${DEMO_NAME_PREFIX}Leadership — invoice drill`,
      type: "phish",
      status: "scheduled",
      templateId: tplInvoice.id,
      groupId: groupLeads.id,
      landingPageId: landSignin.id,
      sendingProfileId: profilePrimary.id,
      launchAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.campaignRecipient.createMany({
    data: leadTargets.map((t) => ({
      campaignId: campaignScheduled.id,
      targetId: t.id,
    })),
  });

  console.log(
    JSON.stringify(
      {
        userId,
        userEmail: user.email,
        templatesCreated: insertedTemplates.count,
        templateIds: templateRows.map((t) => ({ name: t.name, id: t.id })),
        landingPageSlugs: landingPages.map((l) => l.slug),
        campaigns: [campaignDraft.id, campaignScheduled.id],
      },
      null,
      2
    )
  );
  console.log("Demo seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
