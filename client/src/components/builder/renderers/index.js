import AboutSectionRenderer from './AboutSectionRenderer';
import ScheduleSectionRenderer from './ScheduleSectionRenderer';
import SpeakersSectionRenderer from './SpeakersSectionRenderer';

const SECTION_RENDERERS = {
  about: AboutSectionRenderer,
  schedule: ScheduleSectionRenderer,
  speakers: SpeakersSectionRenderer,
};

export default SECTION_RENDERERS;
