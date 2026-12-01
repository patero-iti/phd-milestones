"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LiteratureMatrixPayload, LiteratureSourceItem } from "@/components/literature/types";
import LiteratureDashboardTab from "@/components/literature/LiteratureDashboardTab";
import SourceMatrixTab from "@/components/literature/SourceMatrixTab";
import ThesisMappingTab from "@/components/literature/ThesisMappingTab";
import ConceptsTab from "@/components/literature/ConceptsTab";
import ResearchGapsTab from "@/components/literature/ResearchGapsTab";
import ContributionsTab from "@/components/literature/ContributionsTab";
import QuoteBankTab from "@/components/literature/QuoteBankTab";
import ReadingWorkflowTab from "@/components/literature/ReadingWorkflowTab";
import LiteratureAnalyticsTab from "@/components/literature/LiteratureAnalyticsTab";
import ConceptNetworkTab from "@/components/literature/ConceptNetworkTab";
import SourceFormModal from "@/components/literature/SourceFormModal";
import SourceDetailModal from "@/components/literature/SourceDetailModal";
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  GitBranch,
  Layers,
  LayoutDashboard,
  Library,
  Plus,
  Quote,
  Table2,
} from "lucide-react";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "matrix", label: "Source Matrix", icon: Table2 },
  { id: "thesis-mapping", label: "Thesis Mapping", icon: BookOpen },
  { id: "concepts", label: "Concepts", icon: Layers },
  { id: "gaps", label: "Research Gaps", icon: AlertTriangle },
  { id: "contributions", label: "Contributions", icon: Award },
  { id: "quotes", label: "Quote Bank", icon: Quote },
  { id: "workflow", label: "Reading Workflow", icon: Compass },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "network", label: "Concept Network", icon: GitBranch },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface LiteratureClientProps {
  data: LiteratureMatrixPayload;
  initialTab?: string;
  initialSectionId?: number | null;
}

export default function LiteratureClient({
  data,
  initialTab,
  initialSectionId = null,
}: LiteratureClientProps) {
  const validInitialTab: TabId = TABS.some((t) => t.id === initialTab)
    ? (initialTab as TabId)
    : initialSectionId
      ? "thesis-mapping"
      : "dashboard";

  const [activeTab, setActiveTab] = useState<TabId>(validInitialTab);
  const [matrixConceptFilter, setMatrixConceptFilter] = useState<number | null>(null);
  const [matrixChapterFilter, setMatrixChapterFilter] = useState<number | "unused" | "all">("all");
  const [mappingSectionId, setMappingSectionId] = useState<number | null>(initialSectionId);

  // Source Add/Edit & Detail Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<LiteratureSourceItem | null>(null);
  const [detailSourceId, setDetailSourceId] = useState<number | null>(null);

  // Quick-add quote triggers
  const [quotePrefillSourceId, setQuotePrefillSourceId] = useState<number | null>(null);
  const [quotePrefillSectionId, setQuotePrefillSectionId] = useState<number | null>(null);
  const [quoteCreateSignal, setQuoteCreateSignal] = useState(0);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const detailSource =
    detailSourceId !== null ? data.sources.find((s) => s.id === detailSourceId) ?? null : null;

  const selectTab = useCallback((tabId: TabId) => {
    setActiveTab(tabId);
    const btn = tabRefs.current[tabId];
    if (btn && typeof btn.scrollIntoView === "function") {
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, []);

  // Keyboard navigation for tablist (ArrowLeft / ArrowRight / Home / End)
  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = TABS[nextIdx];
      selectTab(targetTab.id);
      tabRefs.current[targetTab.id]?.focus();
    }
  };

  useEffect(() => {
    if (initialSectionId) {
      setMappingSectionId(initialSectionId);
      setActiveTab("thesis-mapping");
    }
  }, [initialSectionId]);

  const openAddSource = () => {
    setEditingSource(null);
    setFormOpen(true);
  };

  const openEditSource = (src: LiteratureSourceItem) => {
    setEditingSource(src);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Module Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 sm:p-7 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/25 text-indigo-200 text-xs font-semibold mb-3 border border-indigo-400/25">
              <Library className="w-3.5 h-3.5 text-indigo-300" aria-hidden="true" />
              <span>PhD Knowledge Management &amp; Synthesis Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Literature Matrix Module
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
              Organise sources, map citations directly to your 7 thesis chapters, track reading streaks, harvest quotes, surface research gaps, and visualise your conceptual framework.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openAddSource}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Literature Source
            </button>
            <button
              type="button"
              onClick={() => {
                setQuotePrefillSourceId(null);
                setQuotePrefillSectionId(null);
                setQuoteCreateSignal((n) => n + 1);
                selectTab("quotes");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl border border-white/15 transition"
            >
              <Quote className="w-4 h-4" aria-hidden="true" />
              Save Quote
            </button>
          </div>
        </div>
      </div>

      {/* Single-Row Scrollable Accessible Tab Bar (modern-web-guidance: tabs) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-2 pt-1">
        <div
          role="tablist"
          aria-label="Literature Matrix sections"
          className="lit-tablist items-center gap-1 border-b border-slate-100"
        >
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`lit-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="lit-tab inline-flex items-center gap-1.5 px-3.5 py-3 text-xs font-semibold text-slate-600 hover:text-indigo-700 transition whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 rounded-t-md"
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <div role="tabpanel" aria-labelledby={`lit-tab-${activeTab}`}>
        {activeTab === "dashboard" && (
          <LiteratureDashboardTab
            data={data}
            onNavigateTab={(t) => selectTab(t as TabId)}
            onOpenAddSource={openAddSource}
            onSelectConceptFilter={(conceptId) => {
              setMatrixChapterFilter("all");
              setMatrixConceptFilter(conceptId);
              selectTab("matrix");
            }}
            onSelectChapterFilter={(ch) => {
              setMatrixConceptFilter(null);
              setMatrixChapterFilter(ch);
              selectTab("matrix");
            }}
          />
        )}

        {activeTab === "matrix" && (
          <SourceMatrixTab
            data={data}
            initialConceptId={matrixConceptFilter}
            initialChapterFilter={matrixChapterFilter}
            onClearExternalFilters={() => {
              setMatrixConceptFilter(null);
              setMatrixChapterFilter("all");
            }}
            onOpenAddSource={openAddSource}
            onSelectSource={(src) => setDetailSourceId(src.id)}
          />
        )}

        {activeTab === "thesis-mapping" && (
          <ThesisMappingTab
            data={data}
            initialSectionId={mappingSectionId}
            onSelectSource={(src) => setDetailSourceId(src.id)}
            onOpenAddQuoteForSection={(secId) => {
              setQuotePrefillSourceId(null);
              setQuotePrefillSectionId(secId);
              setQuoteCreateSignal((n) => n + 1);
              selectTab("quotes");
            }}
          />
        )}

        {activeTab === "concepts" && (
          <ConceptsTab
            data={data}
            onFilterMatrixByConcept={(conceptId) => {
              setMatrixChapterFilter("all");
              setMatrixConceptFilter(conceptId);
              selectTab("matrix");
            }}
          />
        )}

        {activeTab === "gaps" && <ResearchGapsTab data={data} />}

        {activeTab === "contributions" && (
          <ContributionsTab data={data} onSelectSource={(src) => setDetailSourceId(src.id)} />
        )}

        {activeTab === "quotes" && (
          <QuoteBankTab
            data={data}
            prefillSourceId={quotePrefillSourceId}
            prefillSectionId={quotePrefillSectionId}
            openCreateSignal={quoteCreateSignal}
            onClearPrefill={() => {
              setQuotePrefillSourceId(null);
              setQuotePrefillSectionId(null);
            }}
          />
        )}

        {activeTab === "workflow" && (
          <ReadingWorkflowTab data={data} onSelectSource={(src) => setDetailSourceId(src.id)} />
        )}

        {activeTab === "analytics" && <LiteratureAnalyticsTab data={data} />}

        {activeTab === "network" && (
          <ConceptNetworkTab
            data={data}
            onSelectSource={(src) => setDetailSourceId(src.id)}
            onJumpToSection={(secId) => {
              setMappingSectionId(secId);
              selectTab("thesis-mapping");
            }}
          />
        )}
      </div>

      {/* Add / Edit Source Dialog */}
      <SourceFormModal
        key={editingSource ? `edit-${editingSource.id}` : formOpen ? "new-open" : "new-closed"}
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingSource(null);
        }}
        editingSource={editingSource}
        concepts={data.concepts}
        chapters={data.chapters}
      />

      {/* Source Detail & Usage View Dialog */}
      <SourceDetailModal
        source={detailSource}
        onClose={() => setDetailSourceId(null)}
        onEdit={(src) => openEditSource(src)}
        onQuickAddQuote={(srcId) => {
          setQuotePrefillSourceId(srcId);
          setQuotePrefillSectionId(null);
          setQuoteCreateSignal((n) => n + 1);
          selectTab("quotes");
        }}
        allSources={data.sources}
        concepts={data.concepts}
        chapters={data.chapters}
        quotes={data.quotes}
        relations={data.sourceRelations}
      />
    </div>
  );
}
