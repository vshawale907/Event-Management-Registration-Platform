import AboutSectionEditor from './AboutSectionEditor';
import ScheduleSectionEditor from './ScheduleSectionEditor';
import SpeakersSectionEditor from './SpeakersSectionEditor';
import SponsorsSectionEditor from './SponsorsSectionEditor';
import VenueSectionEditor from './VenueSectionEditor';

const SECTION_EDITORS = {
  about: AboutSectionEditor,
  schedule: ScheduleSectionEditor,
  speakers: SpeakersSectionEditor,
  sponsors: SponsorsSectionEditor,
  venue: VenueSectionEditor,
};

export default SECTION_EDITORS;
