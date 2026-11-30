import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clear existing records if re-seeding
  await prisma.wordLog.deleteMany();
  await prisma.subsection.deleteMany();
  await prisma.section.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.task.deleteMany();
  await prisma.supervisorGoal.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.meetingNote.deleteMany();
  await prisma.monthPlan.deleteMany();
  await prisma.masterChecklistItem.deleteMany();
  await prisma.masterChecklistGroup.deleteMany();

interface SubsectionData {
  subsectionNumber?: string;
  title: string;
  targetWords: number;
  orderIndex: number;
}

interface SectionData {
  sectionNumber: string;
  title: string;
  targetWords: number;
  orderIndex: number;
  isCentrepiece?: boolean;
  notes?: string;
  subsections?: SubsectionData[];
}

interface ChapterData {
  number: number;
  title: string;
  targetWords: number;
  description?: string;
  orderIndex: number;
  sections: SectionData[];
}

  // ----------------------------------------------------
  // 1. CHAPTERS & SECTIONS (90,000 words total)
  // ----------------------------------------------------
  const chaptersData: ChapterData[] = [
    {
      number: 1,
      title: "Introduction",
      targetWords: 5000,
      description: "Foundational context, research questions, aims and site overview",
      orderIndex: 1,
      sections: [
        { sectionNumber: "1.1", title: "Background to the Study", targetWords: 1000, orderIndex: 1 },
        { sectionNumber: "1.2", title: "Disability, Media and Social Participation", targetWords: 800, orderIndex: 2 },
        { sectionNumber: "1.3", title: "The Emergence of Disability-Led Radio", targetWords: 600, orderIndex: 3 },
        { sectionNumber: "1.4", title: "Research Problem", targetWords: 700, orderIndex: 4 },
        { sectionNumber: "1.5", title: "Research Aim", targetWords: 150, orderIndex: 5 },
        { sectionNumber: "1.6", title: "Research Questions", targetWords: 150, orderIndex: 6 },
        {
          sectionNumber: "1.7",
          title: "Significance of the Study",
          targetWords: 900,
          orderIndex: 7,
          subsections: [
            { subsectionNumber: "1.7.1", title: "Contribution to Disability Studies", targetWords: 300, orderIndex: 1 },
            { subsectionNumber: "1.7.2", title: "Contribution to Media and Communication Studies", targetWords: 300, orderIndex: 2 },
            { subsectionNumber: "1.7.3", title: "Contribution to Community Development Research", targetWords: 300, orderIndex: 3 },
          ],
        },
        { sectionNumber: "1.8", title: "Overview of the Research Site: Radio DADAA", targetWords: 450, orderIndex: 8 },
        { sectionNumber: "1.9", title: "Thesis Structure", targetWords: 250, orderIndex: 9 },
      ],
    },
    {
      number: 2,
      title: "Literature Review",
      targetWords: 22000,
      description: "Theoretical grounding in Disability Studies, Counterpublics, Media & Sonic Citizenship",
      orderIndex: 2,
      sections: [
        { sectionNumber: "2.1", title: "Introduction", targetWords: 500, orderIndex: 1 },
        {
          sectionNumber: "2.2",
          title: "Foundations in Disability Studies",
          targetWords: 3500,
          orderIndex: 2,
          subsections: [
            { subsectionNumber: "2.2.1", title: "Models of Disability (Medical, Social, Rights-Based)", targetWords: 1200, orderIndex: 1 },
            { subsectionNumber: "2.2.2", title: "Disability Justice", targetWords: 800, orderIndex: 2 },
            { subsectionNumber: "2.2.3", title: "Access Intimacy", targetWords: 700, orderIndex: 3 },
            { subsectionNumber: "2.2.4", title: "Belonging, Inclusion and Participation", targetWords: 800, orderIndex: 4 },
          ],
        },
        {
          sectionNumber: "2.3",
          title: "Disability, Power and Sovereignty",
          targetWords: 4500,
          isCentrepiece: true,
          orderIndex: 3,
          notes: "Intellectual Centrepiece: Establishes the foundational concept of Disability Sovereignty.",
          subsections: [
            { subsectionNumber: "2.3.1", title: "Disability and Power", targetWords: 700, orderIndex: 1 },
            { subsectionNumber: "2.3.2", title: "Historical Exclusion and Institutional Control", targetWords: 700, orderIndex: 2 },
            { subsectionNumber: "2.3.3", title: "Disability Sovereignty", targetWords: 800, orderIndex: 3 },
            { subsectionNumber: "2.3.4", title: "Epistemic Sovereignty", targetWords: 600, orderIndex: 4 },
            { subsectionNumber: "2.3.5", title: "Voice Sovereignty", targetWords: 700, orderIndex: 5 },
            { subsectionNumber: "2.3.6", title: "Digital Sovereignty", targetWords: 300, orderIndex: 6 },
            { subsectionNumber: "2.3.7", title: "Data Sovereignty", targetWords: 250, orderIndex: 7 },
            { subsectionNumber: "2.3.8", title: "AI Sovereignty", targetWords: 250, orderIndex: 8 },
            { subsectionNumber: "2.3.9", title: "Disability Activism and Collective Agency", targetWords: 200, orderIndex: 9 },
          ],
        },
        {
          sectionNumber: "2.4",
          title: "Public Spheres, Counterpublics and Citizenship",
          targetWords: 3000,
          orderIndex: 4,
          subsections: [
            { subsectionNumber: "2.4.1", title: "Habermas and the Public Sphere", targetWords: 700, orderIndex: 1 },
            { subsectionNumber: "2.4.2", title: "Critiques of the Public Sphere", targetWords: 500, orderIndex: 2 },
            { subsectionNumber: "2.4.3", title: "Counterpublic Theory", targetWords: 700, orderIndex: 3 },
            { subsectionNumber: "2.4.4", title: "Disability Counterpublics", targetWords: 600, orderIndex: 4 },
            { subsectionNumber: "2.4.5", title: "Disability Citizenship", targetWords: 500, orderIndex: 5 },
          ],
        },
        {
          sectionNumber: "2.5",
          title: "Community Media and Participatory Communication",
          targetWords: 3000,
          orderIndex: 5,
          subsections: [
            { subsectionNumber: "2.5.1", title: "Defining Community Media", targetWords: 500, orderIndex: 1 },
            { subsectionNumber: "2.5.2", title: "Community Radio as Participatory Media", targetWords: 700, orderIndex: 2 },
            { subsectionNumber: "2.5.3", title: "Community Media and Social Change", targetWords: 500, orderIndex: 3 },
            { subsectionNumber: "2.5.4", title: "Disability Representation in Media", targetWords: 600, orderIndex: 4 },
            { subsectionNumber: "2.5.5", title: "Disability-Led Media Production", targetWords: 700, orderIndex: 5 },
          ],
        },
        {
          sectionNumber: "2.6",
          title: "Sonic Citizenship and Disability-Led Radio",
          targetWords: 3000,
          isCentrepiece: true,
          orderIndex: 6,
          notes: "Intellectual Centrepiece: Second theoretical anchor connecting sound to citizenship.",
          subsections: [
            { subsectionNumber: "2.6.1", title: "Radio as a Sonic Public Sphere", targetWords: 600, orderIndex: 1 },
            { subsectionNumber: "2.6.2", title: "Sound, Listening and Identity", targetWords: 500, orderIndex: 2 },
            { subsectionNumber: "2.6.3", title: "Sonic Citizenship", targetWords: 800, orderIndex: 3 },
            { subsectionNumber: "2.6.4", title: "Voice, Storytelling and Audio Culture", targetWords: 500, orderIndex: 4 },
            { subsectionNumber: "2.6.5", title: "Disability-Led Radio as Sonic Citizenship", targetWords: 600, orderIndex: 5 },
          ],
        },
        {
          sectionNumber: "2.7",
          title: "Community Building, Participation and Belonging",
          targetWords: 3000,
          orderIndex: 7,
          subsections: [
            { subsectionNumber: "2.7.1", title: "Communities of Practice", targetWords: 600, orderIndex: 1 },
            { subsectionNumber: "2.7.2", title: "Social Capital", targetWords: 400, orderIndex: 2 },
            { subsectionNumber: "2.7.3", title: "Community Formation", targetWords: 500, orderIndex: 3 },
            { subsectionNumber: "2.7.4", title: "Social Participation", targetWords: 500, orderIndex: 4 },
            { subsectionNumber: "2.7.5", title: "Belonging and Identity", targetWords: 500, orderIndex: 5 },
            { subsectionNumber: "2.7.6", title: "Media Participation and Community Connection", targetWords: 500, orderIndex: 6 },
          ],
        },
        {
          sectionNumber: "2.8",
          title: "Theoretical and Conceptual Framework",
          targetWords: 2000,
          orderIndex: 8,
          notes: "Synthesis chapter bringing together all theoretical threads.",
          subsections: [
            { subsectionNumber: "2.8.1", title: "Ecological Systems Theory", targetWords: 400, orderIndex: 1 },
            { subsectionNumber: "2.8.2", title: "Disability Justice", targetWords: 250, orderIndex: 2 },
            { subsectionNumber: "2.8.3", title: "Counterpublic Theory", targetWords: 250, orderIndex: 3 },
            { subsectionNumber: "2.8.4", title: "Disability Sovereignty", targetWords: 250, orderIndex: 4 },
            { subsectionNumber: "2.8.5", title: "Voice Sovereignty", targetWords: 250, orderIndex: 5 },
            { subsectionNumber: "2.8.6", title: "Sonic Citizenship", targetWords: 250, orderIndex: 6 },
            { subsectionNumber: "2.8.7", title: "Community Building and Belonging", targetWords: 150, orderIndex: 7 },
            { subsectionNumber: "2.8.8", title: "Proposed Conceptual Model", targetWords: 200, orderIndex: 8 },
          ],
        },
        { sectionNumber: "2.9", title: "Research Gap", targetWords: 500, orderIndex: 9 },
        { sectionNumber: "2.10", title: "Chapter Summary", targetWords: 500, orderIndex: 10 },
      ],
    },
    {
      number: 3,
      title: "Research Design and Methodology",
      targetWords: 12000,
      description: "Qualitative case study, reflexive thematic analysis, and ethics",
      orderIndex: 3,
      sections: [
        { sectionNumber: "3.1", title: "Introduction", targetWords: 300, orderIndex: 1 },
        {
          sectionNumber: "3.2",
          title: "Research Paradigm",
          targetWords: 1800,
          orderIndex: 2,
          subsections: [
            { subsectionNumber: "3.2.1", title: "Interpretivism", targetWords: 900, orderIndex: 1 },
            { subsectionNumber: "3.2.2", title: "Constructivist Inquiry", targetWords: 900, orderIndex: 2 },
          ],
        },
        {
          sectionNumber: "3.3",
          title: "Research Design",
          targetWords: 1700,
          orderIndex: 3,
          subsections: [
            { subsectionNumber: "3.3.1", title: "Qualitative Case Study", targetWords: 900, orderIndex: 1 },
            { subsectionNumber: "3.3.2", title: "Researching Disability-Led Media", targetWords: 800, orderIndex: 2 },
          ],
        },
        { sectionNumber: "3.4", title: "Case Study Context: Radio DADAA", targetWords: 1000, orderIndex: 4 },
        { sectionNumber: "3.5", title: "Participant Recruitment", targetWords: 1500, orderIndex: 5 },
        {
          sectionNumber: "3.6",
          title: "Data Collection",
          targetWords: 2400,
          orderIndex: 6,
          subsections: [
            { subsectionNumber: "3.6.1", title: "Semi-Structured Interviews", targetWords: 800, orderIndex: 1 },
            { subsectionNumber: "3.6.2", title: "Observation", targetWords: 600, orderIndex: 2 },
            { subsectionNumber: "3.6.3", title: "Organisational Documents", targetWords: 500, orderIndex: 3 },
            { subsectionNumber: "3.6.4", title: "Audio and Broadcast Materials", targetWords: 500, orderIndex: 4 },
          ],
        },
        {
          sectionNumber: "3.7",
          title: "Data Analysis",
          targetWords: 1700,
          orderIndex: 7,
          subsections: [
            { subsectionNumber: "3.7.1", title: "Reflexive Thematic Analysis", targetWords: 900, orderIndex: 1 },
            { subsectionNumber: "3.7.2", title: "Coding and Theme Development", targetWords: 800, orderIndex: 2 },
          ],
        },
        { sectionNumber: "3.8", title: "Research Ethics", targetWords: 800, orderIndex: 8 },
        { sectionNumber: "3.9", title: "Trustworthiness and Rigour", targetWords: 500, orderIndex: 9 },
        { sectionNumber: "3.10", title: "Researcher Positionality", targetWords: 300, orderIndex: 10 },
        { sectionNumber: "3.11", title: "Chapter Summary", targetWords: 300, orderIndex: 11 },
      ],
    },
    {
      number: 4,
      title: "Creating Spaces of Voice",
      targetWords: 14000,
      description: "Findings 1: Pathways, broadcasting, identity, and Voice Sovereignty",
      orderIndex: 4,
      sections: [
        { sectionNumber: "4.1", title: "Introduction", targetWords: 500, orderIndex: 1 },
        { sectionNumber: "4.2", title: "Pathways into Radio Participation", targetWords: 2500, orderIndex: 2 },
        { sectionNumber: "4.3", title: "Learning, Creativity and Skill Development", targetWords: 2500, orderIndex: 3 },
        { sectionNumber: "4.4", title: "Broadcasting as Self-Expression", targetWords: 2500, orderIndex: 4 },
        { sectionNumber: "4.5", title: "Negotiating Disability and Identity", targetWords: 2500, orderIndex: 5 },
        {
          sectionNumber: "4.6",
          title: "Voice Sovereignty in Practice",
          targetWords: 3500,
          isCentrepiece: true,
          notes: "Intellectual Centrepiece: Dominant findings section illustrating voice sovereignty empirically.",
          orderIndex: 6,
        },
        { sectionNumber: "4.7", title: "Chapter Summary", targetWords: 500, orderIndex: 7 },
      ],
    },
    {
      number: 5,
      title: "Building Community Through Sound",
      targetWords: 14000,
      description: "Findings 2: Community formation, culture, belonging, and Sonic Citizenship",
      orderIndex: 5,
      sections: [
        { sectionNumber: "5.1", title: "Introduction", targetWords: 500, orderIndex: 1 },
        { sectionNumber: "5.2", title: "Community Formation Through Broadcasting", targetWords: 3000, orderIndex: 2 },
        { sectionNumber: "5.3", title: "Shared Experience and Disability Culture", targetWords: 2500, orderIndex: 3 },
        { sectionNumber: "5.4", title: "Belonging and Mutual Support", targetWords: 3000, orderIndex: 4 },
        { sectionNumber: "5.5", title: "Listening Communities", targetWords: 2000, orderIndex: 5 },
        {
          sectionNumber: "5.6",
          title: "Sonic Citizenship and Collective Identity",
          targetWords: 2500,
          isCentrepiece: true,
          notes: "Intellectual Centrepiece: Shows sonic citizenship in collective broadcasting practice.",
          orderIndex: 6,
        },
        { sectionNumber: "5.7", title: "Chapter Summary", targetWords: 500, orderIndex: 7 },
      ],
    },
    {
      number: 6,
      title: "Discussion",
      targetWords: 18000,
      description: "Where the PhD earns its doctorate: theoretical integration and original contributions",
      orderIndex: 6,
      sections: [
        { sectionNumber: "6.1", title: "Introduction", targetWords: 500, orderIndex: 1 },
        {
          sectionNumber: "6.2",
          title: "Disability Sovereignty and Media Participation",
          targetWords: 3500,
          isCentrepiece: true,
          notes: "Intellectual Centrepiece: Core theoretical synthesis.",
          orderIndex: 2,
        },
        { sectionNumber: "6.3", title: "Community Radio as a Disability Counterpublic", targetWords: 3000, orderIndex: 3 },
        { sectionNumber: "6.4", title: "Digital, Data and AI Sovereignty", targetWords: 2000, orderIndex: 4, notes: "Keep proportional to actual findings." },
        { sectionNumber: "6.5", title: "Implications for Disability-Led Media", targetWords: 2500, orderIndex: 5 },
        { sectionNumber: "6.6", title: "Implications for Policy and Practice", targetWords: 2500, orderIndex: 6, notes: "CBAA, disability policy, accessibility, cultural participation." },
        {
          sectionNumber: "6.7",
          title: "Towards a Framework of Disability Sonic Citizenship",
          targetWords: 3500,
          isCentrepiece: true,
          notes: "Intellectual Centrepiece: Final original contribution articulation.",
          orderIndex: 7,
        },
        { sectionNumber: "6.8", title: "Chapter Summary", targetWords: 500, orderIndex: 8 },
      ],
    },
    {
      number: 7,
      title: "Conclusion",
      targetWords: 5000,
      description: "Synthesis, contributions, limitations, and final reflections",
      orderIndex: 7,
      sections: [
        { sectionNumber: "7.1", title: "Overview of the Study", targetWords: 500, orderIndex: 1 },
        {
          sectionNumber: "7.2",
          title: "Summary of Findings",
          targetWords: 1500,
          orderIndex: 2,
          subsections: [
            { subsectionNumber: "7.2.1", title: "Participation", targetWords: 375, orderIndex: 1 },
            { subsectionNumber: "7.2.2", title: "Community Building", targetWords: 375, orderIndex: 2 },
            { subsectionNumber: "7.2.3", title: "Belonging", targetWords: 375, orderIndex: 3 },
            { subsectionNumber: "7.2.4", title: "Sovereignty and Citizenship", targetWords: 375, orderIndex: 4 },
          ],
        },
        {
          sectionNumber: "7.3",
          title: "Theoretical Contributions",
          targetWords: 1200,
          orderIndex: 3,
          subsections: [
            { subsectionNumber: "7.3.1", title: "Contribution 1", targetWords: 400, orderIndex: 1 },
            { subsectionNumber: "7.3.2", title: "Contribution 2", targetWords: 400, orderIndex: 2 },
            { subsectionNumber: "7.3.3", title: "Contribution 3", targetWords: 400, orderIndex: 3 },
          ],
        },
        { sectionNumber: "7.4", title: "Methodological Contributions", targetWords: 600, orderIndex: 4 },
        { sectionNumber: "7.5", title: "Practical Implications", targetWords: 400, orderIndex: 5 },
        { sectionNumber: "7.6", title: "Limitations", targetWords: 300, orderIndex: 6 },
        { sectionNumber: "7.7", title: "Recommendations for Future Research", targetWords: 300, orderIndex: 7 },
        { sectionNumber: "7.8", title: "Final Reflections", targetWords: 200, orderIndex: 8 },
      ],
    },
  ];

  for (const ch of chaptersData) {
    const { sections, ...chapterFields } = ch;
    const createdChapter = await prisma.chapter.create({
      data: chapterFields,
    });

    for (const sec of sections) {
      const { subsections, ...sectionFields } = sec;
      const createdSection = await prisma.section.create({
        data: {
          ...sectionFields,
          chapterId: createdChapter.id,
        },
      });

      if (subsections && subsections.length > 0) {
        for (const sub of subsections) {
          await prisma.subsection.create({
            data: {
              ...sub,
              sectionId: createdSection.id,
            },
          });
        }
      }
    }
  }

  console.log("✅ Seeded 7 chapters, sections and subsections.");

  // ----------------------------------------------------
  // 2. 24-MONTH ROADMAP, TASKS, SUPERVISOR GOALS & MILESTONES
  // ----------------------------------------------------
  const monthsData = [
    // YEAR 2 (Months 1 - 12)
    {
      yearNumber: 2,
      monthNumber: 1,
      focusTitle: "Thesis Architecture & Setup",
      tasks: [
        "Merge proposal and literature review into single thesis document",
        "Finalise chapter structure",
        "Create thesis style template",
        "Create master reference library",
        "Create literature matrix",
      ],
      supervisorGoals: [
        "Discuss overall thesis structure",
        "Discuss chapter sequencing",
        "Discuss literature review reorganisation",
        "Discuss expectations for Year 2",
      ],
      milestones: ["Thesis architecture approved"],
    },
    {
      yearNumber: 2,
      monthNumber: 2,
      focusTitle: "Foundations in Disability Studies (Ch 2.2)",
      tasks: [
        "Draft Models of Disability",
        "Draft Disability Justice",
        "Draft Access Intimacy",
        "Draft Belonging, Inclusion and Participation",
      ],
      supervisorGoals: [
        "Review Disability Studies section",
        "Confirm relevance of Disability Justice",
        "Discuss gaps in foundational literature",
      ],
      milestones: ["Section 2.2 complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 3,
      focusTitle: "Disability, Power and Sovereignty (Ch 2.3)",
      tasks: [
        "Draft Disability and Power",
        "Draft Historical Exclusion",
        "Draft Disability Sovereignty",
      ],
      supervisorGoals: [
        "Test sovereignty concept",
        "Discuss theoretical position",
        "Confirm thesis direction",
      ],
      milestones: [
        "Core sovereignty argument established",
        "Chapter 1 Introduction completed",
      ],
    },
    {
      yearNumber: 2,
      monthNumber: 4,
      focusTitle: "Voice and Epistemic Sovereignty",
      tasks: [
        "Draft Epistemic Sovereignty",
        "Draft Voice Sovereignty",
        "Draft Activism and Collective Agency",
      ],
      supervisorGoals: [
        "Discuss activism vs sovereignty",
        "Refine conceptual language",
        "Identify key authors",
      ],
      milestones: ["Sovereignty section complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 5,
      focusTitle: "Counterpublic Theory (Ch 2.4)",
      tasks: [
        "Draft Public Sphere",
        "Draft Critiques of the Public Sphere",
        "Draft Counterpublic Theory",
        "Draft Disability Counterpublics",
        "Draft Disability Citizenship",
      ],
      supervisorGoals: [
        "Confirm role of Habermas",
        "Confirm role of Fraser",
        "Discuss Disability Citizenship",
      ],
      milestones: ["Counterpublic framework complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 6,
      focusTitle: "Community Media Literature (Ch 2.5)",
      tasks: [
        "Draft Community Media",
        "Draft Community Radio",
        "Draft Participatory Communication",
        "Draft Disability Representation",
        "Draft Disability-Led Media",
      ],
      supervisorGoals: [
        "Confirm case study framing",
        "Review media literature",
        "Confirm literature coverage",
      ],
      milestones: ["Community media section complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 7,
      focusTitle: "Sonic Citizenship (Ch 2.6)",
      tasks: [
        "Draft Radio as Sonic Public Sphere",
        "Draft Sound and Identity",
        "Draft Sonic Citizenship",
        "Draft Disability-Led Radio",
      ],
      supervisorGoals: [
        "Explore originality of Sonic Citizenship",
        "Discuss contribution to media theory",
      ],
      milestones: ["Sonic Citizenship section complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 8,
      focusTitle: "Community Building and Belonging (Ch 2.7)",
      tasks: [
        "Draft Communities of Practice",
        "Draft Social Capital",
        "Draft Community Formation",
        "Draft Participation",
        "Draft Belonging",
      ],
      supervisorGoals: [
        "Align literature with research questions",
        "Identify emerging contribution",
      ],
      milestones: ["Community building section complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 9,
      focusTitle: "Framework Development (Ch 2.8)",
      tasks: [
        "Draft Ecological Systems Theory",
        "Draft Disability Justice Framework",
        "Draft Counterpublic Framework",
        "Draft Conceptual Framework",
        "Draft Conceptual Diagram",
      ],
      supervisorGoals: [
        "Review Theoretical Framework",
        "Review Conceptual Framework",
        "Review Framework Diagram",
      ],
      milestones: ["Conceptual model approved"],
    },
    {
      yearNumber: 2,
      monthNumber: 10,
      focusTitle: "Complete Literature Review (Ch 2)",
      tasks: [
        "Draft Research Gap",
        "Draft Chapter Summary",
        "Perform integrated editing across Chapter 2",
      ],
      supervisorGoals: [
        "Full Chapter 2 review",
        "Identify remaining gaps",
      ],
      milestones: ["Literature Review complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 11,
      focusTitle: "Methodology Part 1 (Ch 3)",
      tasks: [
        "Draft Paradigm",
        "Draft Research Design",
        "Draft Case Study Context",
        "Draft Recruitment Strategy",
      ],
      supervisorGoals: [
        "Review methodology",
        "Prepare for ethics approval",
      ],
      milestones: ["First half of methodology complete"],
    },
    {
      yearNumber: 2,
      monthNumber: 12,
      focusTitle: "Methodology Part 2 & Ethics (Ch 3)",
      tasks: [
        "Draft Data Collection",
        "Draft Data Analysis",
        "Draft Ethics",
        "Draft Rigour",
        "Draft Positionality",
      ],
      supervisorGoals: [
        "Full methodology review",
        "Recruitment planning",
        "Data collection planning",
      ],
      milestones: ["Methodology chapter complete"],
    },

    // YEAR 3 (Months 13 - 24)
    {
      yearNumber: 3,
      monthNumber: 13,
      focusTitle: "Participant Recruitment",
      tasks: [
        "Recruit participants",
        "Establish interview schedule",
        "Pilot interviews",
      ],
      supervisorGoals: ["Recruitment progress review"],
      milestones: ["Recruitment complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 14,
      focusTitle: "Interviews Round 1 & Initial Coding",
      tasks: [
        "Conduct interviews",
        "Begin coding",
        "Write field notes",
      ],
      supervisorGoals: ["Initial data reflections"],
      milestones: ["First coding completed"],
    },
    {
      yearNumber: 3,
      monthNumber: 15,
      focusTitle: "Interviews Round 2 & Emerging Themes",
      tasks: [
        "Continue interviews",
        "Continue coding",
      ],
      supervisorGoals: ["Discuss emerging themes"],
      milestones: ["Preliminary themes identified"],
    },
    {
      yearNumber: 3,
      monthNumber: 16,
      focusTitle: "Observation and Document Collection",
      tasks: [
        "Conduct observation",
        "Collect organisational documents",
        "Collect broadcast materials",
      ],
      supervisorGoals: ["Confirm data saturation strategy"],
      milestones: ["Data collection complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 17,
      focusTitle: "Reflexive Thematic Analysis",
      tasks: [
        "Coding review",
        "Theme development",
        "Theme refinement",
      ],
      supervisorGoals: ["Final theme confirmation"],
      milestones: ["Theme map complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 18,
      focusTitle: "Planning Findings Chapters (Ch 4 & 5)",
      tasks: [
        "Build Chapter 4 structure",
        "Build Chapter 5 structure",
      ],
      supervisorGoals: ["Agree findings chapter structure"],
      milestones: ["Findings outline approved"],
    },
    {
      yearNumber: 3,
      monthNumber: 19,
      focusTitle: "Drafting Chapter 4 (Part 1)",
      tasks: [
        "Draft Participation section",
        "Draft Learning section",
        "Draft Skill Development section",
      ],
      supervisorGoals: ["Review first findings chapter"],
      milestones: ["Half of Chapter 4 drafted"],
    },
    {
      yearNumber: 3,
      monthNumber: 20,
      focusTitle: "Chapter 4 Completion (Voice Sovereignty)",
      tasks: [
        "Draft Identity section",
        "Draft Self-Expression section",
        "Draft Voice Sovereignty in Practice section",
      ],
      supervisorGoals: ["Chapter 4 review"],
      milestones: ["Chapter 4 complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 21,
      focusTitle: "Drafting Chapter 5 (Part 1)",
      tasks: [
        "Draft Community Formation section",
        "Draft Disability Culture section",
        "Draft Belonging section",
      ],
      supervisorGoals: ["Review Chapter 5 progress"],
      milestones: ["Majority of Chapter 5 drafted"],
    },
    {
      yearNumber: 3,
      monthNumber: 22,
      focusTitle: "Chapter 5 Completion (Sonic Citizenship)",
      tasks: [
        "Draft Listening Communities section",
        "Draft Sonic Citizenship section",
      ],
      supervisorGoals: ["Findings synthesis discussion"],
      milestones: ["Chapter 5 complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 23,
      focusTitle: "Discussion Chapter (Ch 6)",
      tasks: [
        "Draft Disability Sovereignty",
        "Draft Counterpublics",
        "Draft Sonic Citizenship Framework",
        "Draft Implications",
      ],
      supervisorGoals: [
        "Critical discussion of contributions",
        "Critical discussion of originality",
        "Critical discussion of final argument",
      ],
      milestones: ["Chapter 6 complete"],
    },
    {
      yearNumber: 3,
      monthNumber: 24,
      focusTitle: "Conclusion & Full Draft Submission (Ch 7)",
      tasks: [
        "Draft Chapter 7 Conclusion",
        "Final thesis editing",
        "Final formatting & referencing",
      ],
      supervisorGoals: [
        "Submission readiness review",
        "Timeline to examination",
      ],
      milestones: ["Complete thesis draft submitted"],
    },
  ];

  for (const m of monthsData) {
    const createdMonth = await prisma.monthPlan.create({
      data: {
        yearNumber: m.yearNumber,
        monthNumber: m.monthNumber,
        focusTitle: m.focusTitle,
      },
    });

    for (let i = 0; i < m.tasks.length; i++) {
      await prisma.task.create({
        data: {
          monthPlanId: createdMonth.id,
          title: m.tasks[i],
          orderIndex: i + 1,
        },
      });
    }

    for (let i = 0; i < m.supervisorGoals.length; i++) {
      await prisma.supervisorGoal.create({
        data: {
          monthPlanId: createdMonth.id,
          goalText: m.supervisorGoals[i],
          orderIndex: i + 1,
        },
      });
    }

    for (const ms of m.milestones) {
      await prisma.milestone.create({
        data: {
          monthPlanId: createdMonth.id,
          title: ms,
        },
      });
    }
  }

  console.log("✅ Seeded 24 months of roadmap, tasks, supervisor goals, and milestones.");

  // ----------------------------------------------------
  // 3. MASTER CHECKLISTS & AUDITS
  // ----------------------------------------------------
  const masterGroups = [
    {
      groupKey: "YEAR_2_CHECKPOINT",
      title: "End of Year 2 Checkpoint",
      items: [
        { category: "Chapters", title: "Chapter 1 Complete", orderIndex: 1 },
        { category: "Chapters", title: "Chapter 2 Complete", orderIndex: 2 },
        { category: "Chapters", title: "Chapter 3 Complete", orderIndex: 3 },
        { category: "Research", title: "Ethics Approved", orderIndex: 4 },
        { category: "Research", title: "Recruitment Materials Ready", orderIndex: 5 },
        { category: "Research", title: "Interview Schedule Finalised", orderIndex: 6 },
        { category: "Research", title: "Participant Recruitment Plan Finalised", orderIndex: 7 },
        { category: "Conceptual Development", title: "Disability Sovereignty Framework Developed", orderIndex: 8 },
        { category: "Conceptual Development", title: "Voice Sovereignty Framework Developed", orderIndex: 9 },
        { category: "Conceptual Development", title: "Sonic Citizenship Framework Developed", orderIndex: 10 },
      ],
    },
    {
      groupKey: "CHAPTER_APPROVALS",
      title: "Chapter Completion & Supervisor Approval Checklist",
      items: [
        { category: "Chapter 1 Introduction", title: "Complete", orderIndex: 1 },
        { category: "Chapter 1 Introduction", title: "Supervisor approved", orderIndex: 2 },
        { category: "Chapter 1 Introduction", title: "Revisions incorporated", orderIndex: 3 },
        { category: "Chapter 2 Literature Review", title: "Complete", orderIndex: 4 },
        { category: "Chapter 2 Literature Review", title: "Literature current", orderIndex: 5 },
        { category: "Chapter 2 Literature Review", title: "Research gap identified", orderIndex: 6 },
        { category: "Chapter 2 Literature Review", title: "Supervisor approved", orderIndex: 7 },
        { category: "Chapter 3 Methodology", title: "Complete", orderIndex: 8 },
        { category: "Chapter 3 Methodology", title: "Ethics aligned", orderIndex: 9 },
        { category: "Chapter 3 Methodology", title: "Supervisor approved", orderIndex: 10 },
        { category: "Chapter 4 Findings (Voice)", title: "Themes supported by evidence", orderIndex: 11 },
        { category: "Chapter 4 Findings (Voice)", title: "Quotations included", orderIndex: 12 },
        { category: "Chapter 4 Findings (Voice)", title: "Supervisor approved", orderIndex: 13 },
        { category: "Chapter 5 Findings (Community)", title: "Themes supported by evidence", orderIndex: 14 },
        { category: "Chapter 5 Findings (Community)", title: "Quotations included", orderIndex: 15 },
        { category: "Chapter 5 Findings (Community)", title: "Supervisor approved", orderIndex: 16 },
        { category: "Chapter 6 Discussion", title: "Findings linked to theory", orderIndex: 17 },
        { category: "Chapter 6 Discussion", title: "Sovereignty framework articulated", orderIndex: 18 },
        { category: "Chapter 6 Discussion", title: "Sonic Citizenship framework articulated", orderIndex: 19 },
        { category: "Chapter 6 Discussion", title: "Supervisor approved", orderIndex: 20 },
        { category: "Chapter 7 Conclusion", title: "Research questions answered", orderIndex: 21 },
        { category: "Chapter 7 Conclusion", title: "Contributions stated", orderIndex: 22 },
        { category: "Chapter 7 Conclusion", title: "Future research identified", orderIndex: 23 },
        { category: "Chapter 7 Conclusion", title: "Supervisor approved", orderIndex: 24 },
      ],
    },
    {
      groupKey: "PRE_SUBMISSION",
      title: "Pre-Submission Master Audit",
      items: [
        { category: "Theory", title: "Ecological Systems Theory integrated", orderIndex: 1 },
        { category: "Theory", title: "Disability Justice integrated", orderIndex: 2 },
        { category: "Theory", title: "Counterpublic Theory integrated", orderIndex: 3 },
        { category: "Conceptual Contribution", title: "Disability Sovereignty clearly articulated", orderIndex: 4 },
        { category: "Conceptual Contribution", title: "Voice Sovereignty clearly articulated", orderIndex: 5 },
        { category: "Conceptual Contribution", title: "Sonic Citizenship clearly articulated", orderIndex: 6 },
        { category: "Conceptual Contribution", title: "Conceptual model finalised", orderIndex: 7 },
        { category: "Research Quality", title: "Data saturation achieved", orderIndex: 8 },
        { category: "Research Quality", title: "Audit trail maintained", orderIndex: 9 },
        { category: "Research Quality", title: "Reflexive journal complete", orderIndex: 10 },
        { category: "Research Quality", title: "Coding decisions documented", orderIndex: 11 },
        { category: "Submission Readiness", title: "References complete", orderIndex: 12 },
        { category: "Submission Readiness", title: "Formatting complete", orderIndex: 13 },
        { category: "Submission Readiness", title: "Appendices complete", orderIndex: 14 },
        { category: "Submission Readiness", title: "Thesis proofread", orderIndex: 15 },
        { category: "Submission Readiness", title: "Supervisor sign-off received", orderIndex: 16 },
        { category: "Submission Readiness", title: "Ready for examination", orderIndex: 17 },
      ],
    },
  ];

  for (const group of masterGroups) {
    const createdGroup = await prisma.masterChecklistGroup.create({
      data: {
        groupKey: group.groupKey,
        title: group.title,
      },
    });

    for (const item of group.items) {
      await prisma.masterChecklistItem.create({
        data: {
          groupId: createdGroup.id,
          category: item.category,
          title: item.title,
          orderIndex: item.orderIndex,
        },
      });
    }
  }

  console.log("✅ Seeded master checklist groups and audit items.");
  console.log("🎉 Complete seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
