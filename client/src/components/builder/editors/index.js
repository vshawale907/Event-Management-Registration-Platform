import AboutSectionEditor from './AboutSectionEditor';
import ScheduleSectionEditor from './ScheduleSectionEditor';
import SpeakersSectionEditor from './SpeakersSectionEditor';
import SponsorsSectionEditor from './SponsorsSectionEditor';

const SECTION_EDITORS = {
  about: AboutSectionEditor,
  schedule: ScheduleSectionEditor,
  speakers: SpeakersSectionEditor,
  sponsors: SponsorsSectionEditor,
};

export default SECTION_EDITORS;
