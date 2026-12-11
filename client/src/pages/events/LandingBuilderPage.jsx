import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  LayoutTemplate,
  Monitor,
  Palette,
  Save,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { eventsApi, getErrorMessage, landingApi } from '../../api';
import useToast from '../../hooks/useToast';
import { Badge, Button, SkeletonCard } from '../../components/ui';
import { SECTION_CATALOG, normalizeSectionsOrder } from '../../components/builder/landingDefaults';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';
import HeroHighlightsEditor from '../../components/builder/editors/HeroHighlightsEditor';
import SECTION_EDITORS from '../../components/builder/editors';

const EDITOR_TABS = [
  { id: 'sections', label: 'Sections', icon: LayoutTemplate },
  { id: 'hero', label: 'Hero & Highlights', icon: Sparkles },
  { id: 'theme', label: 'Theme', icon: Palette },
];

export default function LandingBuilderPage() {
  const { id: eventId } = useParams();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [landing, setLanding] = useState(null);
  const [activeTab, setActiveTab] = useState('sections');
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evData, landingData] = await Promise.all([
        eventsApi.getEvent(eventId),
        landingApi.getLanding(eventId),
      ]);
      setEvent(evData.event);
      const doc = landingData.landing;
      const ordered = normalizeSectionsOrder(
        [...(doc?.sections || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
      setLanding({ ...doc, sections: ordered });
      setSelectedSectionId(ordered[0]?.id || null);
      setDirty(false);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load landing page'));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    if (!landing) return;
    setSaveError('');
    setSaving(true);
    try {
      const payload = {
        template: landing.template || 'modern',
        theme: landing.theme,
        hero: landing.hero,
        highlights: (landing.highlights || []).map((h) => h.trim()).filter(Boolean),
        sections: normalizeSectionsOrder(landing.sections || []),
      };
      const data = await landingApi.updateLanding(eventId, payload);
      setLanding(data.landing);
      setDirty(false);
      toast.success('Landing page saved');
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Failed to save landing page'));
    } finally {
      setSaving(false);
    }
  };

  const selectedSection = (landing?.sections || []).find(
    (s) => s.id === selectedSectionId
  );

  const handleUpdateSection = (sectionId, nextData) => {
    setLanding((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, data: nextData } : s
      ),
    }));
    setDirty(true);
  };

  const ActiveSectionEditor = selectedSection
    ? SECTION_EDITORS[selectedSection.type]
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={`/events/${eventId}/form`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Form Builder</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-ink">Landing Page Builder</h1>
            {event && <Badge status={event.status}>{event.status}</Badge>}
            {dirty && <Badge variant="warning">Unsaved changes</Badge>}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {event ? event.name : 'Design your public event page with live preview.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/events/${eventId}/preview`} target="_blank" rel="noreferrer">
            <Button variant="outline" leftIcon={<Eye className="h-4 w-4" />}>
              Full Preview
            </Button>
          </Link>
          <Link to={`/events/${eventId}/manage`}>
            <Button variant="outline" rightIcon={<ExternalLink className="h-4 w-4" />}>
              Publish &amp; Manage
            </Button>
          </Link>
          <Button
            onClick={handleSave}
            loading={saving}
            disabled={loading || Boolean(error)}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save Landing
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {saveError}
        </div>
      )}

      {loading || !landing ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SkeletonCard />
          </div>
          <div className="lg:col-span-7">
            <SkeletonCard />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Editor Panel */}
          <div className="space-y-4 lg:col-span-5">
            <div className="card-surface p-2">
              <div className="grid grid-cols-3 gap-1">
                {EDITOR_TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={[
                      'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition',
                      activeTab === id
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                    ].join(' ')}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'sections' && (
              <div className="space-y-4">
                <div className="card-surface p-4">
                  <h2 className="text-sm font-bold text-ink">Page Sections</h2>
                  {landing.sections.length === 0 ? (
                    <p className="mt-3 text-xs text-ink-muted">
                      No sections yet. Use the section library to add content blocks.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {landing.sections.map((section) => {
                        const selected = section.id === selectedSectionId;
                        return (
                          <li key={section.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedSectionId(section.id)}
                              className={[
                                'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition',
                                selected
                                  ? 'border-brand-400 bg-brand-50 text-brand-800'
                                  : 'border-surface-border bg-surface hover:bg-surface-muted text-ink',
                              ].join(' ')}
                            >
                              <span className="truncate">
                                {SECTION_CATALOG[section.type]?.label || section.type}:{' '}
                                {section.data?.title || section.type}
                              </span>
                              <span className="text-[11px] font-normal text-ink-subtle">
                                {section.enabled === false ? 'Hidden' : 'Visible'}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {selectedSection && (
                  <div className="card-surface p-5">
                    <div className="mb-4 flex items-center justify-between border-b border-surface-border pb-3">
                      <h3 className="text-sm font-bold text-ink">
                        Edit {SECTION_CATALOG[selectedSection.type]?.label || selectedSection.type}
                      </h3>
                      <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                        {selectedSection.type}
                      </span>
                    </div>
                    {ActiveSectionEditor ? (
                      <ActiveSectionEditor
                        data={selectedSection.data || {}}
                        onChange={(nextData) =>
                          handleUpdateSection(selectedSection.id, nextData)
                        }
                      />
                    ) : (
                      <p className="text-xs text-ink-muted">
                        Editor for {selectedSection.type} coming next.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'hero' && (
              <HeroHighlightsEditor
                hero={landing.hero}
                highlights={landing.highlights}
                onChangeHero={(nextHero) => {
                  setLanding((prev) => ({ ...prev, hero: nextHero }));
                  setDirty(true);
                }}
                onChangeHighlights={(nextHighlights) => {
                  setLanding((prev) => ({ ...prev, highlights: nextHighlights }));
                  setDirty(true);
                }}
              />
            )}

            {activeTab === 'theme' && (
              <div className="card-surface p-4 text-xs text-ink-muted">
                Theme customizer ready for configuration.
              </div>
            )}
          </div>

          {/* Right Live Preview Pane */}
          <div className="lg:col-span-7">
            <div className="card-surface overflow-hidden">
              <div className="flex items-center justify-between border-b border-surface-border bg-surface-muted px-4 py-2.5">
                <span className="text-xs font-semibold text-ink-muted">
                  Live Preview
                </span>
                <div className="flex items-center gap-1 rounded-lg border border-surface-border bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('desktop')}
                    aria-label="Desktop preview"
                    className={`rounded-md p-1.5 ${
                      previewMode === 'desktop'
                        ? 'bg-brand-50 text-brand-600'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('mobile')}
                    aria-label="Mobile preview"
                    className={`rounded-md p-1.5 ${
                      previewMode === 'mobile'
                        ? 'bg-brand-50 text-brand-600'
                        : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="max-h-[75vh] overflow-y-auto bg-slate-100 p-3 sm:p-4">
                <div
                  className={[
                    'mx-auto overflow-hidden rounded-xl border border-surface-border bg-white shadow-card transition-all',
                    previewMode === 'mobile' ? 'max-w-sm' : 'w-full',
                  ].join(' ')}
                >
                  <LandingPreviewRenderer event={event} landing={landing} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
