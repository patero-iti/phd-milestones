# LiteratureMatrix.md

# Literature Matrix Module

## Overview

The Literature Matrix Module is the intellectual centre of the PhD Thesis Operating System.

Unlike a traditional reference manager, the Literature Matrix is designed to help researchers:

- Organise literature
- Track reading progress
- Connect sources to thesis chapters
- Build theoretical frameworks
- Identify literature gaps
- Track emerging contributions
- Support thesis writing
- Develop conceptual models

The module should function as both a literature database and a knowledge management system.

---

# Goals

The Literature Matrix should answer:

1. What have I read?
2. What have I not read?
3. Which literature supports a specific chapter?
4. Which literature supports a specific concept?
5. Where are the gaps in my literature review?
6. Which sources support my emerging contribution?
7. What citations and quotes are available for a section I am currently writing?

---

# Module Architecture

Literature Matrix

├── Dashboard
├── Source Database
├── Thesis Mapping
├── Concept Mapping
├── Research Gap Tracker
├── Contribution Tracker
├── Quote Bank
├── Reading Workflow
├── Literature Analytics
└── Concept Network Visualisation

---

# Literature Matrix Dashboard

## Purpose

Provide a high-level overview of the literature review.

---

## Statistics

Display:

```text
Total Sources

Sources Read

Sources Cited

Sources Integrated

Sources Remaining
```

Example:

```text
Total Sources: 163

Read: 124

Cited: 88

Integrated: 57

Remaining: 39
```

---

## Literature by Concept

Display counts for each concept.

Example:

```text
Disability Justice: 29

Access Intimacy: 15

Counterpublic Theory: 31

Voice Sovereignty: 10

Disability Sovereignty: 7

Sonic Citizenship: 4

Community Building: 26

Participation: 19
```

---

## Literature by Chapter

Display:

```text
Chapter 1

Chapter 2

Chapter 3

Chapter 6

Unused Sources
```

---

## Reading Activity

Display:

```text
Articles Added This Month

Articles Read This Month

Articles Cited This Month
```

---

## Gap Warnings

Examples:

```text
Sonic Citizenship

Only 4 sources

Recommended:
Expand Literature
```

```text
Voice Sovereignty

10 sources

Moderate Coverage
```

---

# Source Database

## Purpose

Store all literature records.

---

## Core Fields

```typescript
interface LiteratureSource {
    id: string;
    title: string;
    authors: string[];
    year: number;
    journal?: string;
    publisher?: string;
    doi?: string;
    isbn?: string;
    url?: string;
    abstract?: string;
    notes?: string;
}
```

---

# Literature Matrix

## Literature Fields

```typescript
title
authors
year
concepts
chapterSections
importance
readStatus
notes
```

---

# Read Status Workflow

```text
To Read
    ↓

Reading
    ↓

Read
    ↓

Cited
    ↓

Integrated
```

---

## Read Status Definitions

### To Read

Saved but not started.

### Reading

Currently reading.

### Read

Fully read.

### Cited

Used in thesis writing.

### Integrated

Evidence incorporated into argument.

---

# Importance Rating

```text
1 = Peripheral

2 = Useful

3 = Important

4 = Key Source

5 = Foundational
```

Examples:

```text
Habermas = 5

Fraser = 5

Bronfenbrenner = 5

Mia Mingus = 5
```

---

# Thesis Section Mapping

## Purpose

Connect literature directly to thesis chapters.

---

## Multi-Select Chapter Links

Example:

```text
1.2 Disability, Media and Social Participation

2.2.2 Disability Justice

2.3.5 Voice Sovereignty

2.4.3 Counterpublic Theory

2.6 Sonic Citizenship

6.7 Disability Sonic Citizenship Framework
```

---

## Source Usage View

Example:

```text
Fraser (1990)

Used In:

2.4.2 Critiques

2.4.3 Counterpublic Theory

6.3 Disability Counterpublics
```

---

# Concept Mapping

## Purpose

Link every source to concepts.

---

## Concept Tags

Multi-select.

```text
Disability Justice

Access Intimacy

Ecological Systems Theory

Counterpublic Theory

Disability Sovereignty

Voice Sovereignty

Epistemic Sovereignty

Digital Sovereignty

Data Sovereignty

AI Sovereignty

Sonic Citizenship

Community Building

Belonging

Participation

Identity

Community Radio

Disability Media

Citizenship

Community Development
```

---

## Emerging Concepts

User-created tags allowed.

Examples:

```text
Disability Sonic Citizenship

Collective Agency

Audio Activism

Listening Communities
```

---

# Contribution Tracker

## Purpose

Track emerging originality.

---

## Contributions

### Theoretical

Examples:

```text
Disability Sovereignty

Voice Sovereignty

Disability Sonic Citizenship
```

### Methodological

Examples:

```text
Accessible Interviewing

Insider Research Practice
```

### Practical

Examples:

```text
Disability-Led Media Models
```

---

## Contribution Status

```text
Idea

Emerging

Supported

Well Supported

Contribution Ready
```

---

# Research Gap Tracker

## Purpose

Identify areas needing development.

---

## Gap Record

```typescript
interface ResearchGap {
    topic: string;
    currentCoverage: number;
    desiredCoverage: number;
    priority: string;
    notes: string;
}
```

---

## Example

```text
Topic:
Sonic Citizenship

Coverage:
4 sources

Target:
15 sources

Priority:
High
```

---

# Literature Analytics

## Purpose

Analyse thinking patterns.

---

## Analytics

### Sources by Year

Show publication trends.

---

### Sources by Concept

Display:

```text
Counterpublic Theory

31 Sources
```

---

### Sources by Chapter

Display:

```text
Chapter 2

59 Sources
```

---

### Read Status Breakdown

Display charts:

```text
To Read

Reading

Read

Cited

Integrated
```

---

# Quote Bank

## Purpose

Create a searchable repository of citations.

---

## Quote Structure

```typescript
interface Quote {
    sourceId: string;
    text: string;
    page: string;
    concept: string;
    notes: string;
}
```

---

## Example

```text
Source:
Fraser (1990)

Quote:
Subaltern counterpublics...

Page:
67

Concept:
Counterpublic Theory

Used In:
2.4.3 Counterpublic Theory
```

---

## Search Functions

Search by:

```text
Author

Concept

Keyword

Chapter Section
```

---

# Reading Workflow

## Purpose

Manage reading process.

---

### Reading Queue

Display:

```text
Priority Reading

Recently Added

Reading This Week
```

---

### Reading Goals

Example:

```text
10 Articles This Month
```

---

### Reading Streak

Display:

```text
18 Consecutive Days
```

---

# Source Relationships

## Purpose

Show theoretical relationships.

---

### Related Sources

Example:

```text
Fraser

Related To:

Habermas
Young
Warner
```

---

### Citation Networks

Future functionality.

---

# Concept Network Visualisation

## Purpose

Provide an interactive visual representation of the conceptual framework.

---

## Example

```text
Disability Justice
        ↓

Voice Sovereignty
        ↓

Sonic Citizenship
        ↓

Community Building
```

Every node links to:

- Literature
- Quotes
- Thesis Chapters
- Research Notes

---

## Technology

Recommended:

```text
React Flow
```

or

```text
D3.js
```

---

# Thesis Writing Integration

## Purpose

Bridge literature and writing.

---

## For Every Thesis Section

Display:

```text
Recommended Sources

Recommended Quotes

Related Concepts

Research Gaps
```

Example:

```text
2.3.5 Voice Sovereignty

Sources:
12

Quotes:
26

Related Concepts:

Counterpublic Theory

Representation

Disability Justice
```

---

# AI Features (Future)

## Literature Gap Analysis

AI identifies:

```text
Underdeveloped concepts

Missing authors

Weak chapters
```

---

## Citation Recommendations

Suggest sources relevant to:

```text
Current Thesis Section
```

---

## Concept Development Assistant

Suggest:

```text
Potential theoretical contributions

Relationships between concepts

Potential framework expansions
```

---

# MVP Scope

Version 1

✅ Source Database

✅ Literature Matrix

✅ Read Status Tracking

✅ Concept Tags

✅ Chapter Mapping

✅ Dashboard

✅ Research Gap Tracker

✅ Quote Bank

✅ Reading Workflow

---

# Version 2

✅ Contribution Tracker

✅ Literature Analytics

✅ Reading Goals

✅ Supervisor Literature Reports

✅ Export to CSV/XLSX

---

# Version 3

✅ AI Gap Detection

✅ Concept Network Visualisation

✅ Citation Suggestions

✅ Contribution Development Assistant

---

# Success Metrics

The module is successful if a PhD candidate can instantly answer:

1. What literature supports this chapter?
2. What literature supports this concept?
3. Which concepts are underdeveloped?
4. Which sources have I actually used?
5. What is my emerging contribution?
6. What should I read next?
7. Which quote do I need right now for this section?