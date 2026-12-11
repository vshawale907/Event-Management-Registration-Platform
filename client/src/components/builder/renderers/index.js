import AboutSectionRenderer from './AboutSectionRenderer';
import ScheduleSectionRenderer from './ScheduleSectionRenderer';
import SpeakersSectionRenderer from './SpeakersSectionRenderer';
import SponsorsSectionRenderer from './SponsorsSectionRenderer';

const SECTION_RENDERERS = {
  about: AboutSectionRenderer,
  schedule: ScheduleSectionRenderer,
  speakers: SpeakersSectionRenderer,
  sponsors: SponsorsSectionRenderer,
};

export default SECTION_RENDERERS;
