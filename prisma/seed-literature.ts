import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📚 Seeding Literature Matrix Module (additive, preserving existing thesis data)...");

  const existingSources = await prisma.literatureSource.count();
  if (existingSources > 0) {
    console.log(`ℹ️ Found ${existingSources} existing literature sources. Skipping seed to preserve your data.`);
    return;
  }

  // Lookup existing thesis sections & subsections by number
  const sections = await prisma.section.findMany();
  const subsections = await prisma.subsection.findMany();

  const secByNum = new Map(sections.map((s) => [s.sectionNumber, s.id]));
  const subByNum = new Map(
    subsections.filter((s) => s.subsectionNumber).map((s) => [s.subsectionNumber!, s.id])
  );

  const connectSecs = (nums: string[]) =>
    nums.map((n) => secByNum.get(n)).filter((id): id is number => id !== undefined).map((id) => ({ id }));
  const connectSubs = (nums: string[]) =>
    nums.map((n) => subByNum.get(n)).filter((id): id is number => id !== undefined).map((id) => ({ id }));

  // ----------------------------------------------------
  // 1. CONCEPTS (19 Core + 4 Emerging from LiteratureMatrix.md)
  // ----------------------------------------------------
  const conceptsData = [
    { name: "Disability Justice", category: "Core", targetSources: 20, posX: 140, posY: 90, description: "Intersectional movement framework centring disabled leadership, interdependence, and collective liberation." },
    { name: "Access Intimacy", category: "Core", targetSources: 12, posX: 80, posY: 220, description: "Mia Mingus's concept of the elusive, hard-to-describe feeling when someone else 'gets' your access needs." },
    { name: "Ecological Systems Theory", category: "Core", targetSources: 10, posX: 120, posY: 420, description: "Bronfenbrenner's nested systems framework for understanding individual-community-structural interactions." },
    { name: "Counterpublic Theory", category: "Core", targetSources: 20, posX: 390, posY: 80, description: "Subaltern arenas where marginalized groups invent and circulate counterdiscourses (Fraser, Warner)." },
    { name: "Disability Sovereignty", category: "Core", targetSources: 15, posX: 330, posY: 200, description: "Self-determination, epistemic authority, and autonomous control over disabled narratives and spaces." },
    { name: "Voice Sovereignty", category: "Core", targetSources: 15, posX: 500, posY: 200, description: "Control over how one's voice is produced, framed, heard, and valued in public discourse." },
    { name: "Epistemic Sovereignty", category: "Core", targetSources: 10, posX: 250, posY: 310, description: "Authority over lived knowledge production and resistance to epistemic injustice." },
    { name: "Digital Sovereignty", category: "Core", targetSources: 8, posX: 740, posY: 90, description: "Autonomy over digital infrastructures, platforms, and online communication tools." },
    { name: "Data Sovereignty", category: "Core", targetSources: 8, posX: 870, posY: 160, description: "Collective governance and ownership over data collected about and by communities." },
    { name: "AI Sovereignty", category: "Core", targetSources: 8, posX: 860, posY: 270, description: "Self-determination in the design, training, and deployment of AI systems affecting disabled people." },
    { name: "Sonic Citizenship", category: "Core", targetSources: 15, posX: 550, posY: 330, description: "Enacting belonging, civic voice, and public participation through sound, broadcast, and listening." },
    { name: "Community Building", category: "Core", targetSources: 18, posX: 500, posY: 460, description: "Processes through which shared practice and mutual care forge durable social ties." },
    { name: "Belonging", category: "Core", targetSources: 15, posX: 280, posY: 450, description: "Felt sense of being recognized, valued, and at home within a community." },
    { name: "Participation", category: "Core", targetSources: 15, posX: 670, posY: 450, description: "Meaningful involvement in civic, cultural, and media decision-making." },
    { name: "Identity", category: "Core", targetSources: 12, posX: 370, posY: 370, description: "Affirmative disabled identity shaped through storytelling and shared cultural spaces." },
    { name: "Community Radio", category: "Core", targetSources: 18, posX: 690, posY: 220, description: "Non-commercial, participatory broadcasting owned and operated by communities." },
    { name: "Disability Media", category: "Core", targetSources: 15, posX: 650, posY: 130, description: "Representation, accessibility, and disability-led production across media platforms." },
    { name: "Citizenship", category: "Core", targetSources: 12, posX: 800, posY: 360, description: "Cultural, social, and participatory dimensions of civic membership beyond formal legal status." },
    { name: "Community Development", category: "Core", targetSources: 12, posX: 340, posY: 510, description: "Asset-based, participatory strengthening of community capacity and agency." },
    // Emerging concepts from LiteratureMatrix.md
    { name: "Disability Sonic Citizenship", category: "Emerging", targetSources: 12, posX: 460, posY: 280, description: "Emerging doctoral framework synthesizing Disability Sovereignty, Voice Sovereignty, and Sonic Citizenship." },
    { name: "Collective Agency", category: "Emerging", targetSources: 10, posX: 210, posY: 160, description: "Shared power enacted when disabled broadcasters co-produce cultural and political space." },
    { name: "Audio Activism", category: "Emerging", targetSources: 8, posX: 730, posY: 300, description: "Intentional use of radio, podcasts, and sound art to challenge ableism and shift publics." },
    { name: "Listening Communities", category: "Emerging", targetSources: 10, posX: 660, posY: 380, description: "Reciprocal publics formed through attentive, politicized listening across radio airwaves." },
  ];

  const conceptMap = new Map<string, number>();
  for (const c of conceptsData) {
    const created = await prisma.literatureConcept.upsert({
      where: { name: c.name },
      update: {},
      create: c,
    });
    conceptMap.set(created.name, created.id);
  }

  const connectConcepts = (names: string[]) =>
    names.map((n) => conceptMap.get(n)).filter((id): id is number => id !== undefined).map((id) => ({ id }));

  // ----------------------------------------------------
  // 2. CONCEPT NETWORK EDGES (Conceptual Framework Flow)
  // ----------------------------------------------------
  const edgesData: Array<[string, string, string]> = [
    ["Disability Justice", "Disability Sovereignty", "grounds"],
    ["Disability Justice", "Voice Sovereignty", "enables"],
    ["Disability Justice", "Access Intimacy", "embodies"],
    ["Disability Sovereignty", "Voice Sovereignty", "anchors"],
    ["Epistemic Sovereignty", "Disability Sovereignty", "informs"],
    ["Voice Sovereignty", "Sonic Citizenship", "enacts"],
    ["Counterpublic Theory", "Disability Sonic Citizenship", "frames"],
    ["Voice Sovereignty", "Disability Sonic Citizenship", "synthesizes"],
    ["Disability Sovereignty", "Disability Sonic Citizenship", "synthesizes"],
    ["Sonic Citizenship", "Disability Sonic Citizenship", "synthesizes"],
    ["Sonic Citizenship", "Community Building", "fosters"],
    ["Sonic Citizenship", "Listening Communities", "cultivates"],
    ["Community Radio", "Sonic Citizenship", "mediates"],
    ["Disability Media", "Community Radio", "intersects"],
    ["Community Radio", "Audio Activism", "mobilizes"],
    ["Access Intimacy", "Belonging", "nurtures"],
    ["Belonging", "Community Building", "strengthens"],
    ["Ecological Systems Theory", "Community Development", "contextualizes"],
    ["Community Building", "Participation", "expands"],
    ["Disability Justice", "Collective Agency", "activates"],
    ["Digital Sovereignty", "Data Sovereignty", "connects"],
    ["Data Sovereignty", "AI Sovereignty", "governs"],
  ];

  for (const [fromName, toName, label] of edgesData) {
    const fromId = conceptMap.get(fromName);
    const toId = conceptMap.get(toName);
    if (fromId && toId) {
      await prisma.conceptEdge.upsert({
        where: { fromConceptId_toConceptId: { fromConceptId: fromId, toConceptId: toId } },
        update: {},
        create: { fromConceptId: fromId, toConceptId: toId, label },
      });
    }
  }

  // ----------------------------------------------------
  // 3. FOUNDATIONAL LITERATURE SOURCES
  // ----------------------------------------------------
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const sourcesInput = [
    {
      key: "fraser1990",
      title: "Rethinking the Public Sphere: A Contribution to the Critique of Actually Existing Democracy",
      authors: ["Fraser, N."],
      year: 1990,
      journal: "Social Text",
      doi: "10.2307/466240",
      abstract: "Critiques Habermas's bourgeois public sphere and introduces subaltern counterpublics as parallel discursive arenas where members of subordinated social groups invent and circulate counterdiscourses.",
      notes: "Core anchor for Section 2.4.2, 2.4.3, and Chapter 6 Disability Counterpublics discussion.",
      readStatus: "Integrated",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(14),
      citedAt: daysAgo(7),
      concepts: ["Counterpublic Theory", "Citizenship", "Participation", "Voice Sovereignty"],
      sections: ["2.4", "2.8", "6.3"],
      subsections: ["2.4.2", "2.4.3", "2.4.4", "2.8.3"],
    },
    {
      key: "habermas1989",
      title: "The Structural Transformation of the Public Sphere: An Inquiry into a Category of Bourgeois Society",
      authors: ["Habermas, J."],
      year: 1989,
      publisher: "MIT Press",
      isbn: "9780262581080",
      abstract: "Foundational historical and sociological account of the emergence and transformation of the bourgeois public sphere as an arena of rational-critical debate.",
      notes: "Foundational theoretical baseline before introducing feminist and disability counterpublic critiques.",
      readStatus: "Cited",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(22),
      citedAt: daysAgo(12),
      concepts: ["Counterpublic Theory", "Citizenship", "Participation"],
      sections: ["2.4"],
      subsections: ["2.4.1", "2.4.2"],
    },
    {
      key: "bronfenbrenner1979",
      title: "The Ecology of Human Development: Experiments by Nature and Design",
      authors: ["Bronfenbrenner, U."],
      year: 1979,
      publisher: "Harvard University Press",
      isbn: "9780674224575",
      abstract: "Presents Ecological Systems Theory, conceptualizing human development across nested micro-, meso-, exo-, and macrosystems.",
      notes: "Frames multi-level analysis of Radio DADAA broadcasters across studio, organization, community, and societal systems.",
      readStatus: "Integrated",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(18),
      citedAt: daysAgo(9),
      concepts: ["Ecological Systems Theory", "Community Development", "Community Building", "Participation"],
      sections: ["2.8", "6.4"],
      subsections: ["2.8.1"],
    },
    {
      key: "mingus2011",
      title: "Access Intimacy: The Missing Link",
      authors: ["Mingus, M."],
      year: 2011,
      publisher: "Leaving Evidence",
      url: "https://leavingevidence.wordpress.com/2011/05/05/access-intimacy-the-missing-link/",
      abstract: "Introduces 'access intimacy' to describe the relational, interdependent care experienced when access is shared rather than treated as an individual logistical burden.",
      notes: "Essential for understanding studio relationships, relational accessibility, and collective belonging at Radio DADAA.",
      readStatus: "Integrated",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(10),
      citedAt: daysAgo(5),
      concepts: ["Access Intimacy", "Disability Justice", "Belonging", "Community Building"],
      sections: ["2.2", "4.4", "5.3"],
      subsections: ["2.2.2", "2.2.3", "2.2.4"],
    },
    {
      key: "sinsinvalid2019",
      title: "Skin, Tooth, and Bone: The Basis of Movement is Our People (A Disability Justice Primer)",
      authors: ["Sins Invalid"],
      year: 2019,
      publisher: "Sins Invalid",
      abstract: "Articulates the ten principles of Disability Justice, centring intersectionality, leadership of those most impacted, interdependence, and collective access.",
      notes: "Foundational anchor for Disability Justice and collective agency in Section 2.2.2 and 2.3.9.",
      readStatus: "Cited",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(16),
      citedAt: daysAgo(6),
      concepts: ["Disability Justice", "Disability Sovereignty", "Collective Agency", "Access Intimacy"],
      sections: ["2.2", "2.3", "2.8"],
      subsections: ["2.2.2", "2.3.9", "2.8.2"],
    },
    {
      key: "couldry2010",
      title: "Why Voice Matters: Culture and Politics After Neoliberalism",
      authors: ["Couldry, N."],
      year: 2010,
      publisher: "SAGE Publications",
      isbn: "9781848606623",
      abstract: "Distinguishes between voice as a process (giving an account of oneself) and voice as a value (social recognition of that account), critiquing neoliberal media exclusions.",
      notes: "Directly underpins Voice Sovereignty (Section 2.3.5 & 4.6) and links voice recognition to sonic citizenship.",
      readStatus: "Integrated",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(8),
      citedAt: daysAgo(3),
      concepts: ["Voice Sovereignty", "Epistemic Sovereignty", "Disability Media", "Sonic Citizenship", "Disability Sonic Citizenship"],
      sections: ["1.2", "2.3", "2.6", "4.6", "6.2"],
      subsections: ["2.3.5", "2.6.4", "2.8.5"],
    },
    {
      key: "ellisgoggin2015",
      title: "Disability and the Media",
      authors: ["Ellis, K.", "Goggin, G."],
      year: 2015,
      publisher: "Palgrave Macmillan",
      isbn: "9780230347892",
      abstract: "Comprehensive analysis of how disability is represented, produced, and contested across traditional and digital media landscapes.",
      notes: "Key Australian disability media scholarship directly supporting Chapter 1.2 and Section 2.5.4/2.5.5.",
      readStatus: "Cited",
      importance: 5,
      isPriority: false,
      readAt: daysAgo(11),
      citedAt: daysAgo(4),
      concepts: ["Disability Media", "Disability Sovereignty", "Participation", "Identity", "Digital Sovereignty"],
      sections: ["1.2", "2.5", "6.2"],
      subsections: ["2.5.4", "2.5.5"],
    },
    {
      key: "warner2002",
      title: "Publics and Counterpublics",
      authors: ["Warner, M."],
      year: 2002,
      publisher: "Zone Books",
      isbn: "9781890951283",
      abstract: "Examines how publics are self-organized through discourse and circulation, and how counterpublics maintain awareness of their subordinate status while transforming public culture.",
      notes: "Pairs with Fraser (1990) to show how broadcast circulation constitutes disability counterpublics.",
      readStatus: "Read",
      importance: 4,
      isPriority: false,
      readAt: daysAgo(9),
      citedAt: null,
      concepts: ["Counterpublic Theory", "Listening Communities", "Identity", "Sonic Citizenship"],
      sections: ["2.4", "2.6"],
      subsections: ["2.4.3", "2.4.4", "2.6.1"],
    },
    {
      key: "young2000",
      title: "Inclusion and Democracy",
      authors: ["Young, I. M."],
      year: 2000,
      publisher: "Oxford University Press",
      isbn: "9780198297550",
      abstract: "Argues for communicative democracy that values greeting, rhetoric, and narrative alongside formal argument to include marginalized voices.",
      notes: "Supports inclusive communication models and storytelling as legitimate civic participation.",
      readStatus: "Read",
      importance: 4,
      isPriority: false,
      readAt: daysAgo(15),
      citedAt: null,
      concepts: ["Counterpublic Theory", "Citizenship", "Participation", "Voice Sovereignty"],
      sections: ["2.4", "2.6"],
      subsections: ["2.4.2", "2.4.5", "2.6.4"],
    },
    {
      key: "forde2002",
      title: "Culture, Commitment, Community: The Australian Community Radio Sector",
      authors: ["Forde, S.", "Meadows, M.", "Foxwell, K."],
      year: 2002,
      publisher: "Griffith University",
      abstract: "Landmark empirical study of the Australian community radio sector highlighting grassroots empowerment, cultural maintenance, and local civic engagement.",
      notes: "Grounds the Australian community broadcasting context surrounding Radio DADAA.",
      readStatus: "Read",
      importance: 4,
      isPriority: false,
      readAt: daysAgo(6),
      citedAt: null,
      concepts: ["Community Radio", "Community Building", "Community Development", "Participation"],
      sections: ["1.3", "2.5", "2.7"],
      subsections: ["2.5.1", "2.5.2", "2.5.3", "2.7.6"],
    },
    {
      key: "lacey2013",
      title: "Listening Publics: The Politics and Experience of Listening in the Media Age",
      authors: ["Lacey, K."],
      year: 2013,
      publisher: "Polity Press",
      isbn: "9780745660257",
      abstract: "Reframes media history around the active, political practice of listening and argues that freedom of expression requires an ethic of listening.",
      notes: "High priority for expanding Sonic Citizenship (2.6) and Listening Communities.",
      readStatus: "Reading",
      importance: 5,
      isPriority: true,
      readAt: null,
      citedAt: null,
      concepts: ["Sonic Citizenship", "Listening Communities", "Community Radio", "Disability Sonic Citizenship", "Audio Activism"],
      sections: ["2.6", "5.6", "6.7"],
      subsections: ["2.6.1", "2.6.2", "2.6.3", "2.6.5"],
    },
    {
      key: "braunclarke2022",
      title: "Thematic Analysis: A Practical Guide",
      authors: ["Braun, V.", "Clarke, V."],
      year: 2022,
      publisher: "SAGE Publications",
      isbn: "9781473953246",
      abstract: "Definitive methodological handbook on Reflexive Thematic Analysis, centring researcher subjectivity as an analytic resource.",
      notes: "Core methodology reference for Chapter 3.7 (Reflexive Thematic Analysis) and 3.10 (Positionality).",
      readStatus: "To Read",
      importance: 4,
      isPriority: true,
      readAt: null,
      citedAt: null,
      concepts: ["Epistemic Sovereignty", "Identity"],
      sections: ["3.7", "3.10"],
      subsections: ["3.7.1", "3.7.2"],
    },
  ];

  const sourceMap = new Map<string, number>();
  for (const s of sourcesInput) {
    const created = await prisma.literatureSource.create({
      data: {
        title: s.title,
        authors: s.authors,
        year: s.year,
        journal: s.journal,
        publisher: s.publisher,
        doi: s.doi,
        isbn: s.isbn,
        url: s.url,
        abstract: s.abstract,
        notes: s.notes,
        readStatus: s.readStatus,
        importance: s.importance,
        isPriority: s.isPriority,
        readAt: s.readAt,
        citedAt: s.citedAt,
        concepts: { connect: connectConcepts(s.concepts) },
        sections: { connect: connectSecs(s.sections) },
        subsections: { connect: connectSubs(s.subsections) },
      },
    });
    sourceMap.set(s.key, created.id);
  }

  // ----------------------------------------------------
  // 4. SOURCE RELATIONSHIPS (Theoretical Lineage)
  // ----------------------------------------------------
  const sourceRelations: Array<[string, string, string]> = [
    ["fraser1990", "habermas1989", "Critiques"],
    ["fraser1990", "young2000", "Related To"],
    ["fraser1990", "warner2002", "Extends"],
    ["couldry2010", "fraser1990", "Builds On"],
    ["lacey2013", "habermas1989", "Extends"],
    ["mingus2011", "sinsinvalid2019", "Builds On"],
    ["ellisgoggin2015", "couldry2010", "Complements"],
  ];

  for (const [fromKey, toKey, relationship] of sourceRelations) {
    const fromId = sourceMap.get(fromKey);
    const toId = sourceMap.get(toKey);
    if (fromId && toId) {
      await prisma.sourceRelation.upsert({
        where: { fromSourceId_toSourceId: { fromSourceId: fromId, toSourceId: toId } },
        update: {},
        create: { fromSourceId: fromId, toSourceId: toId, relationship },
      });
    }
  }

  // ----------------------------------------------------
  // 5. QUOTE BANK
  // ----------------------------------------------------
  const quotesData = [
    {
      sourceKey: "fraser1990",
      text: "Subaltern counterpublics are parallel discursive arenas where members of subordinated social groups invent and circulate counterdiscourses, which in turn permit them to formulate oppositional interpretations of their identities, interests, and needs.",
      page: "67",
      conceptName: "Counterpublic Theory",
      sectionNum: "2.4",
      subsectionNum: "2.4.3",
      notes: "Anchor definition for framing Radio DADAA as a disability counterpublic.",
    },
    {
      sourceKey: "mingus2011",
      text: "Access intimacy is that elusive, hard to describe feeling when someone else 'gets' your access needs. The kind of eerie comfort that your disabled self feels with someone on a purely access level.",
      page: "Online",
      conceptName: "Access Intimacy",
      sectionNum: "2.2",
      subsectionNum: "2.2.3",
      notes: "Connects relational studio practices to belonging and interdependence.",
    },
    {
      sourceKey: "couldry2010",
      text: "Treating voice as a value means discriminating in favour of ways of organizing human life and resources that, through their choices, put the value of voice into practice.",
      page: "2",
      conceptName: "Voice Sovereignty",
      sectionNum: "2.3",
      subsectionNum: "2.3.5",
      notes: "Use to differentiate tokenistic inclusion from genuine Voice Sovereignty.",
    },
    {
      sourceKey: "ellisgoggin2015",
      text: "Media are pivotal to how disability is understood, imagined, and experienced in contemporary societies, shaping both social exclusion and possibilities for citizenship.",
      page: "4",
      conceptName: "Disability Media",
      sectionNum: "1.2",
      subsectionNum: undefined,
      notes: "Strong opening citation for Chapter 1.2 Disability, Media and Social Participation.",
    },
  ];

  for (const q of quotesData) {
    const sourceId = sourceMap.get(q.sourceKey);
    if (!sourceId) continue;
    await prisma.literatureQuote.create({
      data: {
        sourceId,
        text: q.text,
        page: q.page,
        conceptId: conceptMap.get(q.conceptName),
        sectionId: secByNum.get(q.sectionNum),
        subsectionId: q.subsectionNum ? subByNum.get(q.subsectionNum) : undefined,
        notes: q.notes,
      },
    });
  }

  // ----------------------------------------------------
  // 6. RESEARCH GAP TRACKER
  // ----------------------------------------------------
  const gapsData = [
    {
      topic: "Sonic Citizenship & Disability Radio",
      conceptName: "Sonic Citizenship",
      sectionNum: "2.6",
      currentCoverage: 3,
      desiredCoverage: 15,
      priority: "High",
      status: "Open",
      notes: "Core thesis centrepiece (Section 2.6 & 6.7). Expand literature on acoustic publics, sonic agency, and disabled listening cultures.",
    },
    {
      topic: "Voice Sovereignty in Community Media",
      conceptName: "Voice Sovereignty",
      sectionNum: "2.3",
      currentCoverage: 3,
      desiredCoverage: 15,
      priority: "High",
      status: "In Progress",
      notes: "Bridge Couldry's voice theory with Indigenous/disability sovereignty scholarship.",
    },
    {
      topic: "Disability Sovereignty & Epistemic Authority",
      conceptName: "Disability Sovereignty",
      sectionNum: "2.3",
      currentCoverage: 2,
      desiredCoverage: 12,
      priority: "High",
      status: "Open",
      notes: "Need additional foundational citations connecting epistemic injustice (Fricker) and self-determination.",
    },
    {
      topic: "Digital, Data & AI Sovereignty for Disabled Creators",
      conceptName: "AI Sovereignty",
      sectionNum: "2.3",
      currentCoverage: 0,
      desiredCoverage: 8,
      priority: "Medium",
      status: "Open",
      notes: "Supports subsections 2.3.6–2.3.8 on emerging technological sovereignty in audio broadcasting.",
    },
  ];

  for (const g of gapsData) {
    await prisma.researchGap.create({
      data: {
        topic: g.topic,
        conceptId: conceptMap.get(g.conceptName),
        sectionId: secByNum.get(g.sectionNum),
        currentCoverage: g.currentCoverage,
        desiredCoverage: g.desiredCoverage,
        priority: g.priority,
        status: g.status,
        notes: g.notes,
      },
    });
  }

  // ----------------------------------------------------
  // 7. CONTRIBUTION TRACKER
  // ----------------------------------------------------
  const contributionsData = [
    {
      title: "Disability Sovereignty",
      category: "Theoretical",
      status: "Supported",
      sectionNum: "2.3",
      description: "Reconceptualizes disabled leadership in media beyond inclusion towards structural, epistemic, and operational self-determination.",
      sourceKeys: ["sinsinvalid2019", "ellisgoggin2015", "couldry2010"],
    },
    {
      title: "Voice Sovereignty",
      category: "Theoretical",
      status: "Well Supported",
      sectionNum: "4.6",
      description: "Articulates how disabled broadcasters reclaim authority over vocal expression, editorial framing, and public legibility.",
      sourceKeys: ["couldry2010", "fraser1990", "young2000"],
    },
    {
      title: "Disability Sonic Citizenship",
      category: "Theoretical",
      status: "Emerging",
      sectionNum: "6.7",
      description: "Original integrative doctoral framework showing how disability-led radio enacts civic belonging and counterpublic agency through sound.",
      sourceKeys: ["fraser1990", "couldry2010", "lacey2013", "warner2002"],
    },
    {
      title: "Accessible Interviewing",
      category: "Methodological",
      status: "Emerging",
      sectionNum: "3.6",
      description: "Relational, access-intimate qualitative interviewing protocols co-designed with disabled broadcasters.",
      sourceKeys: ["mingus2011", "braunclarke2022"],
    },
    {
      title: "Insider Research Practice",
      category: "Methodological",
      status: "Idea",
      sectionNum: "3.10",
      description: "Reflexive methodological contribution navigating insider positioning within disability-led community broadcasting.",
      sourceKeys: ["braunclarke2022", "sinsinvalid2019"],
    },
    {
      title: "Disability-Led Media Models",
      category: "Practical",
      status: "Supported",
      sectionNum: "6.2",
      description: "Actionable governance, studio access, and participatory production blueprint informed by the Radio DADAA case study.",
      sourceKeys: ["forde2002", "ellisgoggin2015", "mingus2011"],
    },
  ];

  for (const contrib of contributionsData) {
    await prisma.researchContribution.create({
      data: {
        title: contrib.title,
        category: contrib.category,
        status: contrib.status,
        description: contrib.description,
        sectionId: secByNum.get(contrib.sectionNum),
        sources: {
          connect: contrib.sourceKeys
            .map((k) => sourceMap.get(k))
            .filter((id): id is number => id !== undefined)
            .map((id) => ({ id })),
        },
      },
    });
  }

  // ----------------------------------------------------
  // 8. READING WORKFLOW SETTINGS & STREAK SEED
  // ----------------------------------------------------
  await prisma.readingSettings.create({
    data: { monthlyGoal: 10 },
  });

  // Seed a 5-day starter reading streak ending today
  for (let i = 0; i < 5; i++) {
    const d = daysAgo(i);
    const dateKey = d.toISOString().slice(0, 10);
    await prisma.readingActivityLog.upsert({
      where: { dateKey },
      update: {},
      create: {
        dateKey,
        articlesRead: i === 0 ? 1 : 2,
        minutesSpent: 45,
        notes: "Literature synthesis & annotation session",
      },
    });
  }

  console.log("✅ Literature Matrix starter data seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding Literature Matrix:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
