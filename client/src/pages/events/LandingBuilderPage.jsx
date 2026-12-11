import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutTemplate,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { eventsApi, getErrorMessage, landingApi } from '../../api';
import useToast from '../../hooks/useToast';
import { Badge, Button, Modal, SkeletonCard } from '../../components/ui';
import {
  SECTION_CATALOG,
  buildDefaultLandingTemplate,
  normalizeSectionsOrder,
} from '../../components/builder/landingDefaults';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';
import HeroHighlightsEditor from '../../components/builder/editors/HeroHighlightsEditor';
import ThemeCustomizer from '../../components/builder/editors/ThemeCustomizer';
import SECTION_EDITORS from '../../components/builder/editors';
import PublishControls from '../../components/events/PublishControls';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;

function validateLandingPayload(payload) {
  if (payload.theme?.primaryColor && !HEX_COLOR_RE.test(payload.theme.primaryColor)) {
    return { message: 'Primary color must be a valid hex color (e.g. #4f46e5).' };
  }
  if (payload.theme?.background && !HEX_COLOR_RE.test(payload.theme.background)) {
    return { message: 'Background color must be a valid hex color (e.g. #ffffff).' };
  }

  for (const section of payload.sections || []) {
    const label = SECTION_CATALOG[section.type]?.label || section.type;
    const data = section.data || {};
    if (section.type === 'about' && !String(data.content || '').trim()) {
      return {
        sectionId: section.id,
        message: `${label} section requires About Content.`,
      };
    }
    if (section.type === 'schedule') {
      const bad = (data.items || []).find(
        (item) => !String(item.time || '').trim() || !String(item.title || '').trim()
      );
      if (bad) {
        return {
          sectionId: section.id,
          message: `${label} items require both a time and a title.`,
        };
      }
    }
    if (section.type === 'speakers') {
      const bad = (data.items || []).find((item) => !String(item.name || '').trim());
      if (bad) {
        return {
          sectionId: section.id,
          message: `Every speaker in ${label} requires a name.`,
        };
      }
    }
    if (section.type === 'sponsors') {
      const bad = (data.items || []).find((item) => !String(item.name || '').trim());
      if (bad) {
        return {
          sectionId: section.id,
          message: `Every sponsor in ${label} requires a name.`,
        };
      }
    }
    if (section.type === 'faqs') {
      const bad = (data.items || []).find(
        (item) => !String(item.question || '').trim() || !String(item.answer || '').trim()
      );
      if (bad) {
        return {
          sectionId: section.id,
          message: `Every item in ${label} requires both a question and an answer.`,
        };
      }
    }
  }
  return null;
}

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
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);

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
    const payload = {
      template: landing.template || 'modern',
      theme: landing.theme,
      hero: landing.hero,
      highlights: (landing.highlights || []).map((h) => h.trim()).filter(Boolean),
      sections: normalizeSectionsOrder(landing.sections || []),
    };

    const validationIssue = validateLandingPayload(payload);
    if (validationIssue) {
      setSaveError(validationIssue.message);
      if (validationIssue.sectionId) {
        setActiveTab('sections');
        setSelectedSectionId(validationIssue.sectionId);
      }
      toast.error(validationIssue.message);
      return;
    }

    setSaving(true);
    try {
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

  const applyDefaultTemplate = () => {
    const starter = buildDefaultLandingTemplate(event);
    setLanding((prev) => ({
      ...prev,
      ...starter,
    }));
    setSelectedSectionId(starter.sections[0]?.id || null);
    setActiveTab('sections');
    setDirty(true);
    setSaveError('');
    setTemplateModalOpen(false);
    toast.success('Starter template loaded — click Save Landing to keep changes');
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

  const handleAddSection = (type) => {
    const spec = SECTION_CATALOG[type];
    if (!spec) return;
    const newId = `${type}-${Date.now().toString(36)}`;
    const clonedData = JSON.parse(JSON.stringify(spec.defaultData));

    setLanding((prev) => {
      const nextSections = normalizeSectionsOrder([
        ...(prev.sections || []),
        {
          id: newId,
          type,
          enabled: true,
          data: clonedData,
        },
      ]);
      return { ...prev, sections: nextSections };
    });
    setSelectedSectionId(newId);
    setDirty(true);
    setAddModalOpen(false);
  };

  const handleToggleSectionEnabled = (sectionId) => {
    setLanding((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, enabled: s.enabled === false } : s
      ),
    }));
    setDirty(true);
  };

  const handleRemoveSection = (sectionId) => {
    setLanding((prev) => {
      const remaining = normalizeSectionsOrder(
        prev.sections.filter((s) => s.id !== sectionId)
      );
      if (selectedSectionId === sectionId) {
        setSelectedSectionId(remaining[0]?.id || null);
      }
      return { ...prev, sections: remaining };
    });
    setDirty(true);
  };

  const handleMoveSection = (index, delta) => {
    setLanding((prev) => {
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= prev.sections.length) {
        return prev;
      }
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, sections: normalizeSectionsOrder(next) };
    });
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
          <Button
            variant="outline"
            disabled={loading || Boolean(error)}
            onClick={() => {
              if ((landing?.sections || []).length === 0) {
                applyDefaultTemplate();
              } else {
                setTemplateModalOpen(true);
              }
            }}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            Default Template
          </Button>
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

      {event && !loading && (
        <PublishControls event={event} onEventUpdated={setEvent} />
      )}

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
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-ink">
                      Page Sections ({landing.sections.length})
                    </h2>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAddModalOpen(true)}
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                    >
                      Add Section
                    </Button>
                  </div>

                  {landing.sections.length === 0 ? (
                    <p className="mt-3 text-xs text-ink-muted">
                      No sections yet. Click &ldquo;Add Section&rdquo; to compose your landing page.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {landing.sections.map((section, idx) => {
                        const selected = section.id === selectedSectionId;
                        const isVisible = section.enabled !== false;
                        return (
                          <li
                            key={section.id}
                            className={[
                              'flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition',
                              selected
                                ? 'border-brand-400 bg-brand-50 text-brand-900'
                                : 'border-surface-border bg-surface hover:bg-surface-muted text-ink',
                            ].join(' ')}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedSectionId(section.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="truncate text-xs font-semibold">
                                {section.data?.title ||
                                  SECTION_CATALOG[section.type]?.label ||
                                  section.type}
                              </p>
                              <p className="text-[11px] uppercase text-ink-subtle">
                                {section.type}
                                {!isVisible ? ' · Hidden' : ''}
                              </p>
                            </button>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleMoveSection(idx, -1)}
                                disabled={idx === 0}
                                aria-label={`Move ${section.type} up`}
                                title="Move up"
                                className="rounded p-1 text-ink-subtle hover:bg-white hover:text-ink disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveSection(idx, 1)}
                                disabled={idx >= landing.sections.length - 1}
                                aria-label={`Move ${section.type} down`}
                                title="Move down"
                                className="rounded p-1 text-ink-subtle hover:bg-white hover:text-ink disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSectionEnabled(section.id)}
                                aria-label={isVisible ? 'Hide section' : 'Show section'}
                                title={isVisible ? 'Hide section' : 'Show section'}
                                className="rounded p-1 text-ink-subtle hover:bg-white hover:text-ink"
                              >
                                {isVisible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSection(section.id)}
                                aria-label={`Remove ${section.type} section`}
                                title="Remove section"
                                className="rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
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
              <ThemeCustomizer
                template={landing.template || 'modern'}
                theme={landing.theme}
                onChangeTemplate={(nextTemplate) => {
                  setLanding((prev) => ({ ...prev, template: nextTemplate }));
                  setDirty(true);
                }}
                onChange={(nextTheme) => {
                  setLanding((prev) => ({ ...prev, theme: nextTheme }));
                  setDirty(true);
                }}
              />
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

      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Landing Section"
        description="Choose a content block to add to your event landing page."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(SECTION_CATALOG).map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAddSection(item.type)}
              className="rounded-xl border border-surface-border bg-surface p-4 text-left transition hover:border-brand-400 hover:bg-brand-50/50"
            >
              <p className="text-sm font-bold text-ink">{item.label}</p>
              <p className="mt-1 text-xs text-ink-muted">{item.description}</p>
            </button>
          ))}
        </div>
      </Modal>
      <Modal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title="Load Default Template?"
        description="This will replace your current theme, hero, highlights, and sections with a ready-to-edit starter layout pre-filled from your event details."
        footer={
          <>
            <Button variant="outline" onClick={() => setTemplateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={applyDefaultTemplate}>Apply Default Template</Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Your saved version on the server will not change until you click{' '}
          <span className="font-semibold text-ink">Save Landing</span>.
        </p>
      </Modal>
    </div>
  );
}
