import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Gropto Foundation Database Seeding...");

  const accounts = [
    ['SUPER_ADMIN', 'Arpit Gupta'],
    ['OPERATIONS_ADMIN', 'Pooja Verma'],
    ['CONTENT_MANAGER', 'Rohan Nair'],
    ['FINANCE_MANAGER', 'Sunita Iyer'],
    ['CRM_VOLUNTEER_MANAGER', 'Vikram Malhotra'],
  ].map(([role, name]) => {
    const email = process.env[role + '_EMAIL']?.trim().toLowerCase();
    const password = process.env[role + '_PASSWORD'];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(role + '_EMAIL must be a valid email address.');
    }
    if (!password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error(role + '_PASSWORD must contain at least 12 characters and at most 72 bytes.');
    }
    const configuredName = process.env[role + '_NAME']?.trim();
    return { role, name: configuredName || name, configuredName, email, password };
  });
  if (new Set(accounts.map(account => account.email)).size !== accounts.length) {
    throw new Error('Each staff account must have a distinct email address.');
  }

  // 1. Roles
  const roles = [
    {
      name: "SUPER_ADMIN",
      label: "Super Admin",
      description: "Full access to everything: users, roles, settings, integrations, audit logs, sensitive approvals.",
      permissions: JSON.stringify(["all"]),
    },
    {
      name: "OPERATIONS_ADMIN",
      label: "Operations Admin",
      description: "Programmes, projects, events, registrations, impact updates, workflows, attendance.",
      permissions: JSON.stringify([
        "programmes:manage",
        "projects:manage",
        "events:manage",
        "impact:manage",
        "volunteers:view",
      ]),
    },
    {
      name: "CONTENT_MANAGER",
      label: "Content & Website Manager",
      description: "Pages, banners, blog, news, gallery, media, SEO, disclosures; no payment or refund access.",
      permissions: JSON.stringify([
        "cms:manage",
        "blog:manage",
        "gallery:manage",
        "testimonials:manage",
        "team:manage",
      ]),
    },
    {
      name: "FINANCE_MANAGER",
      label: "Fundraising & Finance Manager",
      description: "Campaigns, donors, payments, receipts, reconciliation, financial reports, refunds.",
      permissions: JSON.stringify([
        "campaigns:manage",
        "donations:manage",
        "donations:refund",
        "donations:export",
        "finance:reconciliation",
      ]),
    },
    {
      name: "CRM_VOLUNTEER_MANAGER",
      label: "CRM, Volunteer & CSR Manager",
      description: "Enquiries, contacts, follow-ups, pipeline, tasks, volunteer/intern applications, CSR records.",
      permissions: JSON.stringify([
        "crm:manage",
        "leads:manage",
        "volunteers:manage",
        "certificates:manage",
        "csr:manage",
      ]),
    },
  ];

  const roleMap = {};
  for (const r of roles) {
    const createdRole = await prisma.role.upsert({
      where: { name: r.name },
      update: r,
      create: r,
    });
    roleMap[r.name] = createdRole.id;
  }
  console.log("✅ Roles created");

  const users = [];
  for (const { name, configuredName, role, email, password } of accounts) {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = { name, email, passwordHash, roleId: roleMap[role] };
    users.push(await prisma.user.upsert({
      where: { email },
      update: { passwordHash, roleId: user.roleId, name: configuredName || undefined },
      create: user,
    }));
  }
  console.log('Configured staff accounts synced.');
  if (process.argv.includes('--accounts-only')) return;

  // 3. Settings
  const settings = [
    { key: "compliance_badges_enabled", value: "false", description: "Show 80G, 12A, CSR-1 badges (disabled until approved documents supplied)" },
    { key: "gateway_provider", value: "razorpay", description: "Active payment gateway (razorpay / cashfree)" },
    { key: "gateway_mode", value: "sandbox", description: "sandbox or live" },
    { key: "contact_phone", value: "+91 98100 24567", description: "Helpline phone number" },
    { key: "contact_email", value: "connect@groptofoundation.org", description: "Official contact email" },
    { key: "contact_whatsapp", value: "+919810024567", description: "WhatsApp number for quick chat" },
    { key: "office_address", value: "Gropto House, Plot 42, Sector 18, Institutional Hub, New Delhi 110025, India", description: "Registered address" },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    });
  }
  console.log("✅ Settings initialized");

  // 4. Locations (PRD Section 6 & 27)
  const locations = [
    {
      name: "Delhi NCR",
      slug: "delhi-ncr",
      state: "Delhi",
      address: "Gropto House, Plot 42, Institutional Hub, Okhla Phase III, New Delhi 110025",
      phone: "+91 11 4820 1000",
      email: "delhi@groptofoundation.org",
      leadPerson: "Rajesh Mathur",
      sortOrder: 1,
    },
    {
      name: "Mumbai",
      slug: "mumbai",
      state: "Maharashtra",
      address: "204, Technopolis Knowledge Park, Andheri East, Mumbai 400093",
      phone: "+91 22 6710 4000",
      email: "mumbai@groptofoundation.org",
      leadPerson: "Kavita Rao",
      sortOrder: 2,
    },
    {
      name: "Bengaluru",
      slug: "bengaluru",
      state: "Karnataka",
      address: "88, 4th Cross, Koramangala 4th Block, Bengaluru 560034",
      phone: "+91 80 4120 7000",
      email: "bengaluru@groptofoundation.org",
      leadPerson: "Arun Kulkarni",
      sortOrder: 3,
    },
    {
      name: "Lucknow",
      slug: "lucknow",
      state: "Uttar Pradesh",
      address: "C-12, Vibhuti Khand, Gomti Nagar, Lucknow 226010",
      phone: "+91 522 405 8890",
      email: "lucknow@groptofoundation.org",
      leadPerson: "Amitabh Srivastava",
      sortOrder: 4,
    },
    {
      name: "Jaipur",
      slug: "jaipur",
      state: "Rajasthan",
      address: "Flat 101, Civil Lines Marg, Jaipur 302006",
      phone: "+91 141 222 3450",
      email: "jaipur@groptofoundation.org",
      leadPerson: "Meenakshi Rathore",
      sortOrder: 5,
    },
  ];

  for (const loc of locations) {
    await prisma.location.upsert({
      where: { slug: loc.slug },
      update: loc,
      create: loc,
    });
  }
  console.log("✅ CMS Locations created");

  // 5. Impact Counters (PRD Section 7 item 4)
  const impactCounters = [
    {
      metric: "Nutritious Meals Served",
      unit: "Lakh+",
      target: 5.0,
      actual: 3.8,
      reportingPeriod: "FY 2025-26",
      evidenceSource: "Community Kitchen & Logistics Register Ref: GRP/LOG/2026/Q2",
      verifier: "Pooja Verma (Operations)",
      sortOrder: 1,
    },
    {
      metric: "Children Supported in Education",
      unit: "+",
      target: 15000,
      actual: 12450,
      reportingPeriod: "Academic Year 2025-26",
      evidenceSource: "School Enrollment Logs & Attendance Sheets",
      verifier: "Pooja Verma (Operations)",
      sortOrder: 2,
    },
    {
      metric: "Mobile Health Camp Consults",
      unit: "+",
      target: 50000,
      actual: 42800,
      reportingPeriod: "Jan - Oct 2026",
      evidenceSource: "Clinic OPD Registries & Prescription Logs",
      verifier: "Dr. Sandeep Handa (Medical Lead)",
      sortOrder: 3,
    },
    {
      metric: "Active Registered Volunteers",
      unit: "+",
      target: 5000,
      actual: 3850,
      reportingPeriod: "Live Verified Roster",
      evidenceSource: "Volunteer Attendance & Verification Engine",
      verifier: "Vikram Malhotra (CRM/Volunteers)",
      sortOrder: 4,
    },
  ];

  for (const c of impactCounters) {
    const existing = await prisma.impactIndicator.findFirst({
      where: { metric: c.metric },
    });
    if (!existing) {
      await prisma.impactIndicator.create({ data: c });
    }
  }
  console.log("✅ Impact indicators created");

  // 6. Programmes (Focus Areas)
  const programmesData = [
    {
      title: "Mission Poshan: Zero Hunger & Nutrition",
      slug: "mission-poshan",
      tagline: "Eradicating childhood hunger with hot, nutritious daily meals.",
      description: "Mission Poshan delivers balanced hot meals and nutritional supplements to underprivileged children, expectant mothers, and destitute elderlies across urban informal settlements.",
      category: "Nutrition",
      iconName: "Utensils",
      image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
      objectives: "Provide 1,000,000 wholesome meals annually, screen 5,000 children for malnutrition indicators, and educate families on micro-nutrient hygiene.",
      activities: "Centralized hygienic kitchens, refrigerated electric distribution vans, door-to-door ration support for vulnerable families.",
      location: "Delhi NCR, Mumbai, Lucknow",
      outcomes: "94% weight gain improvement among enrolled malnourishment recovery beneficiaries.",
      featured: true,
      sortOrder: 1,
    },
    {
      title: "Shiksha Setu: Digital Classrooms & Remedial Learning",
      slug: "shiksha-setu",
      tagline: "Bridging the education gap for first-generation learners.",
      description: "Equipping slum community centers with smart tablets, curated bilingual curriculum, experiential science kits, and qualified youth tutors to prevent student dropouts.",
      category: "Education",
      iconName: "GraduationCap",
      image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      objectives: "Support 10,000 students in foundational numeracy and literacy; offer 500 secondary school STEM scholarships.",
      activities: "After-school remedial coaching, digital literacy labs, annual scholarship disbursements, career mentorship.",
      location: "Delhi NCR, Bengaluru, Jaipur",
      outcomes: "Average 28% increase in standardized state exam pass rates among regular attendees.",
      featured: true,
      sortOrder: 2,
    },
    {
      title: "Swasthya Raksha: Mobile Health Vans & Preventive Care",
      slug: "swasthya-raksha",
      tagline: "Bringing primary healthcare directly to doorsteps.",
      description: "Our customized medical mobile clinics navigate narrow settlement lanes daily, offering free doctor consultations, diagnostic tests, essential drugs, and hygiene kits.",
      category: "Healthcare",
      iconName: "HeartPulse",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
      objectives: "Conduct 1,200 mobile health camps annually and provide early screening for chronic diseases.",
      activities: "Doctor consultations, basic blood/glucose testing, pediatric growth monitoring, sanitary napkin distribution.",
      location: "Delhi NCR, Mumbai",
      outcomes: "Over 42,000 slum residents treated with zero out-of-pocket consultation or medication expense.",
      featured: true,
      sortOrder: 3,
    },
    {
      title: "Kaushal Vikas: Women Empowerment & Livelihood",
      slug: "kaushal-vikas",
      tagline: "Transforming homemakers into independent micro-entrepreneurs.",
      description: "Vocational training centers teaching cutting & tailoring, artisanal handicrafts, digital bookkeeping, and retail skills with market linkage for financial autonomy.",
      category: "Livelihood",
      iconName: "Briefcase",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
      objectives: "Train 2,500 women annually and assist 60% in establishing self-help micro-enterprises.",
      activities: "Certified 3-month courses, seed grant micro-loans, digital payment onboarding, artisan exhibition stalls.",
      location: "Lucknow, Jaipur",
      outcomes: "Graduates report an average monthly income increase of ₹6,500.",
      featured: true,
      sortOrder: 4,
    },
    {
      title: "Aapda Sahayata: Emergency Disaster Response",
      slug: "aapda-sahayata",
      tagline: "Rapid humanitarian assistance when disaster strikes.",
      description: "A rapid-action volunteer network trained in emergency logistics, ready to deliver dry rations, clean water filtration kits, tarpaulins, and medical aid during floods and crises.",
      category: "Disaster Relief",
      iconName: "ShieldAlert",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
      objectives: "Maintain 48-hour response turnaround for emergency relief in high-vulnerability regions.",
      activities: "Pre-positioned emergency kit warehouses, volunteer disaster drill certifications, rapid field deployment.",
      location: "Pan-India",
      outcomes: "Supported 32,000+ flood-affected families across 3 major climatic events with immediate relief.",
      featured: false,
      sortOrder: 5,
    },
  ];

  const progMap = {};
  for (const p of programmesData) {
    const createdProg = await prisma.programme.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
    progMap[p.slug] = createdProg.id;
  }
  console.log("✅ Programmes created");

  // 7. Campaigns (PRD Section 9)
  const campaignsData = [
    {
      title: "Winter Relief: Warmth for 10,000 Vulnerable Lives",
      slug: "winter-warmth-drive-2026",
      category: "Disaster Relief",
      description: "Every winter, thousands of homeless families and slum dwellers battle freezing nights without adequate protection. Provide high-grade thermal blankets and woolen winter kits.",
      story: "As temperatures plunge across North India, the vulnerable on the streets face life-threatening cold. Gropto Foundation teams distribute warm heavy-duty blankets, woolen socks, thermal caps, and insulated jackets night after night directly to people sleeping on footpaths, railway platforms, and informal settlements.",
      image: "/campaigns/winter-relief.jpg",
      goalAmount: 1000000, // ₹10,00,000
      status: "ACTIVE",
      programmeId: progMap["aapda-sahayata"],
      useOfFunds: "75% Thermal Blankets & Woolen Kits (₹500/kit) | 15% Field Distribution Logistics & Electric Vans | 10% Emergency Healthcare & Hot Tea Distribution",
    },
    {
      title: "Nutritious Meals for 2,000 Malnourished Children",
      slug: "mission-poshan-child-nutrition",
      category: "Nutrition",
      description: "Ensure 2,000 young children receive fresh, wholesome, fortified hot meals every single day to overcome severe acute malnutrition.",
      story: "Proper nutrition in early childhood determines cognitive development and immune health for a lifetime. Mission Poshan operates community kitchens that prepare wholesome meals containing pulses, green vegetables, milk, and seasonal fruits for children whose families cannot afford balanced diets.",
      image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80",
      goalAmount: 1500000, // ₹15,00,000
      status: "ACTIVE",
      programmeId: progMap["mission-poshan"],
      useOfFunds: "80% Fresh Farm Ingredients & Fortified Rations | 12% Kitchen Operations & Certified Hygiene Protocols | 8% Monthly Pediatric Health Assessments",
    },
    {
      title: "Digital Classrooms for First-Generation Slum Youth",
      slug: "digital-classrooms-slum-youth",
      category: "Education",
      description: "Setting up 10 tech-enabled learning hubs equipped with interactive tablets, high-speed connectivity, and coding modules for slum students.",
      story: "In an increasingly digital world, children in underserved urban pockets are left behind due to the lack of hardware and internet access. Shiksha Setu establishes community learning pods where students learn school curricula alongside 21st-century digital skills.",
      image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
      goalAmount: 800000, // ₹8,00,000
      status: "ACTIVE",
      programmeId: progMap["shiksha-setu"],
      useOfFunds: "65% Durable Educational Tablets & Charging Stations | 20% Interactive Learning Software & STEM Kits | 15% Qualified Volunteer Tutor Honorariums",
    },
  ];

  const campMap = {};
  for (const c of campaignsData) {
    const createdCamp = await prisma.campaign.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    campMap[c.slug] = createdCamp.id;
  }
  console.log("✅ Campaigns created");

  // 8. Verified Donations (PRD Section 9: Server calculates campaign totals from verified donations!)
  const donations = [
    {
      publicRef: "GRP-DON-2026-991A",
      campaignId: campMap["winter-warmth-drive-2026"],
      donorName: "Ananya Deshmukh",
      donorEmail: "ananya.d@example.com",
      donorPhone: "+91 98201 11223",
      amount: 15000,
      status: "SUCCESSFUL",
      paymentMode: "GATEWAY",
      gatewayPaymentId: "pay_sim_991823710",
      receiptNumber: "REC-2026-0001",
    },
    {
      publicRef: "GRP-DON-2026-992B",
      campaignId: campMap["winter-warmth-drive-2026"],
      donorName: "Harish Chandra",
      donorEmail: "harish.c@example.com",
      donorPhone: "+91 98112 33445",
      amount: 50000,
      status: "SUCCESSFUL",
      paymentMode: "OFFLINE_CHEQUE",
      offlineApproved: true,
      offlineApprovedBy: "Sunita Iyer (Finance)",
      receiptNumber: "REC-2026-0002",
    },
    {
      publicRef: "GRP-DON-2026-993C",
      campaignId: campMap["winter-warmth-drive-2026"],
      donorName: "Rahul Sengupta",
      donorEmail: "rahul.s@example.com",
      donorPhone: "+91 97118 77665",
      amount: 250000,
      status: "SUCCESSFUL",
      paymentMode: "GATEWAY",
      gatewayPaymentId: "pay_sim_991823712",
      receiptNumber: "REC-2026-0003",
    },
    {
      publicRef: "GRP-DON-2026-881A",
      campaignId: campMap["mission-poshan-child-nutrition"],
      donorName: "Vivek Narayanan",
      donorEmail: "vivek.n@example.com",
      donorPhone: "+91 98451 44556",
      amount: 100000,
      status: "SUCCESSFUL",
      paymentMode: "GATEWAY",
      gatewayPaymentId: "pay_sim_881923101",
      receiptNumber: "REC-2026-0004",
    },
    {
      publicRef: "GRP-DON-2026-882B",
      campaignId: campMap["mission-poshan-child-nutrition"],
      donorName: "Meera Oberoi",
      donorEmail: "meera.o@example.com",
      donorPhone: "+91 98105 66778",
      amount: 350000,
      status: "SUCCESSFUL",
      paymentMode: "OFFLINE_BANK",
      offlineApproved: true,
      offlineApprovedBy: "Sunita Iyer (Finance)",
      receiptNumber: "REC-2026-0005",
    },
    {
      publicRef: "GRP-DON-2026-771A",
      campaignId: campMap["digital-classrooms-slum-youth"],
      donorName: "Shilpa Aggarwal",
      donorEmail: "shilpa.a@example.com",
      donorPhone: "+91 99100 88990",
      amount: 180000,
      status: "SUCCESSFUL",
      paymentMode: "GATEWAY",
      gatewayPaymentId: "pay_sim_771899201",
      receiptNumber: "REC-2026-0006",
    },
  ];

  for (const d of donations) {
    const existing = await prisma.donation.findUnique({
      where: { publicRef: d.publicRef },
    });
    if (!existing) {
      await prisma.donation.create({ data: d });
    }
  }
  console.log("✅ Verified donations created");

  // 9. Volunteer Opportunities & sample Application + Certificate
  const volOpp = await prisma.volunteerOpportunity.upsert({
    where: { slug: "weekend-education-mentor-delhi" },
    update: {},
    create: {
      title: "Weekend Remedial Education Mentor",
      slug: "weekend-education-mentor-delhi",
      roleType: "On-site",
      category: "Teaching",
      skills: "English, Mathematics, Basic Science, Patience with children",
      location: "Delhi NCR (South & East Clusters)",
      capacity: 30,
      status: "OPEN",
      description: "Spend 3 hours on Saturday or Sunday mornings guiding slum youth through foundational concepts, homework assistance, and reading circles.",
      requirements: "Minimum 12th standard completed or undergraduate students/working professionals. Passion for teaching and 3-month commitment.",
    },
  });

  const volApp = await prisma.volunteerApplication.upsert({
    where: { id: "app-seed-001" },
    update: {},
    create: {
      id: "app-seed-001",
      opportunityId: volOpp.id,
      applicantName: "Tanvi Sharma",
      email: "tanvi.sharma@example.com",
      phone: "+91 98110 55443",
      skills: "Math, English, Storytelling",
      availability: "Weekends (4 hrs)",
      preferredLocation: "Delhi NCR",
      stage: "APPROVED",
      hoursServed: 48,
      notes: "Exceptional engagement with primary students. Completed 12 weekend sessions.",
    },
  });

  // Certificate with non-guessable secure token (PRD Section 10)
  await prisma.certificate.upsert({
    where: { token: "GRP-CRT-8842-9901" },
    update: {},
    create: {
      token: "GRP-CRT-8842-9901",
      applicationId: volApp.id,
      recipientName: "Tanvi Sharma",
      roleTitle: "Weekend Remedial Education Mentor",
      programmeName: "Shiksha Setu",
      hoursServed: 48,
      status: "ISSUED",
      issuedByName: "Vikram Malhotra (CRM & Volunteer Lead)",
    },
  });
  console.log("✅ Volunteer opportunity, application, and Certificate 'GRP-CRT-8842-9901' created");

  // 10. Institutional Partners (PRD Section 12)
  const partners = [
    { name: "Tech Mahindra Foundation", sector: "Corporate CSR", website: "https://techmahindrafoundation.org", logoUrl: "Tech Mahindra" },
    { name: "Delhi University Social Work Dept", sector: "Academic Partner", website: "http://du.ac.in", logoUrl: "Delhi University" },
    { name: "Apollo Hospitals CSR", sector: "Healthcare Partner", website: "https://apollohospitals.com", logoUrl: "Apollo Clinics" },
    { name: "HDFC Parivartan", sector: "CSR Grantor", website: "https://hdfcbank.com", logoUrl: "HDFC Parivartan" },
    { name: "Smile Train India", sector: "NGO Network Partner", website: "https://smiletrainindia.org", logoUrl: "Smile Train" },
  ];

  for (const p of partners) {
    const existing = await prisma.partnerOrganisation.findFirst({
      where: { name: p.name },
    });
    if (!existing) {
      await prisma.partnerOrganisation.create({ data: p });
    }
  }
  console.log("✅ Institutional partners created");

  // 11. Testimonials (PRD Section 7 item 12)
  const testimonials = [
    {
      reviewerName: "Rakesh Singhal",
      roleOrTitle: "Corporate CSR Director",
      rating: 5,
      reviewText: "Gropto Foundation's transparency and field rigor are outstanding. Every rupee allocated to Mission Poshan has verifiable distribution records with real-time field audits.",
      source: "Corporate Partner Review",
      isApproved: true,
      sortOrder: 1,
    },
    {
      reviewerName: "Priyanka Joshi",
      roleOrTitle: "Weekend Volunteer",
      rating: 5,
      reviewText: "Volunteering with Shiksha Setu has been a life-altering experience. Seeing children light up when they master their first mathematics puzzle on the tablets is priceless.",
      source: "Volunteer Roster 2026",
      isApproved: true,
      sortOrder: 2,
    },
    {
      reviewerName: "Sunil Grover",
      roleOrTitle: "Monthly Recurring Donor",
      rating: 5,
      reviewText: "I have been sponsoring child meals for over a year. The regular updates and transparent utilization of funds give complete confidence in Gropto Foundation's mission.",
      source: "Donor Community",
      isApproved: true,
      sortOrder: 3,
    },
  ];

  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({
      where: { reviewerName: t.reviewerName },
    });
    if (!existing) {
      await prisma.testimonial.create({ data: t });
    }
  }
  console.log("✅ Testimonials created");

  // 12. Team Members (PRD Section 7 item 10)
  const team = [
    {
      name: "Arpit Gupta",
      designation: "Managing Trustee & Founder",
      bio: "Development sector veteran with 25+ years in public health, humanitarian aid, and social enterprise governance.",
      photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      isLeadership: true,
      sortOrder: 1,
    },
    {
      name: "Pooja Verma",
      designation: "Head of Operations & Logistics",
      bio: "12 years managing large-scale nutrition supply chains, disaster relief distribution networks, and quality assurance.",
      photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
      isLeadership: true,
      sortOrder: 2,
    },
    {
      name: "Sunita Iyer",
      designation: "Head of Finance & Compliance",
      bio: "Chartered Accountant ensuring impeccable statutory reporting, audit diligence, and financial transparency.",
      photoUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
      isLeadership: true,
      sortOrder: 3,
    },
    {
      name: "Vikram Malhotra",
      designation: "Head of CRM & Community Engagement",
      bio: "Leading donor relations, volunteer mobilization, corporate CSR partnerships, and field volunteer impact programs.",
      photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      isLeadership: false,
      sortOrder: 4,
    },
  ];

  for (const m of team) {
    const existing = await prisma.teamMember.findFirst({
      where: { name: m.name },
    });
    if (!existing) {
      await prisma.teamMember.create({ data: m });
    }
  }
  console.log("✅ Team members created");

  // 13. Sample CRM Leads & Contacts (PRD Section 13)
  const contact1 = await prisma.contact.upsert({
    where: { email: "csr.head@infowaretech.com" },
    update: {},
    create: {
      name: "Naveen Chhabra",
      email: "csr.head@infowaretech.com",
      phone: "+91 99881 22334",
      organization: "Infoware Technologies Ltd",
      type: "CSR",
      notes: "Interested in funding 5 Digital Classrooms under FY26-27 CSR mandate.",
    },
  });

  await prisma.crmLead.create({
    data: {
      contactId: contact1.id,
      title: "Infoware Tech - 5 Digital Classrooms CSR Proposal",
      source: "CSR_FORM",
      stage: "QUALIFIED",
      priority: "HIGH",
      ownerId: users.find(user => user.roleId === roleMap.CRM_VOLUNTEER_MANAGER).id,
      estimatedValue: 1200000,
      notes: "First discovery call completed on Oct 28. Presentation deck sent for board committee meeting.",
    },
  });

  console.log("✅ CRM contact and lead pipeline created");
  console.log("🎉 Seeding complete successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

