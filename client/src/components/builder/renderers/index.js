import AboutSectionRenderer from './AboutSectionRenderer';
import ScheduleSectionRenderer from './ScheduleSectionRenderer';
import SpeakersSectionRenderer from './SpeakersSectionRenderer';
import SponsorsSectionRenderer from './SponsorsSectionRenderer';
import VenueSectionRenderer from './VenueSectionRenderer';

const SECTION_RENDERERS = {
  about: AboutSectionRenderer,
  schedule: ScheduleSectionRenderer,
  speakers: SpeakersSectionRenderer,
  sponsors: SponsorsSectionRenderer,
  venue: VenueSectionRenderer,
};

export default SECTION_RENDERERS;
