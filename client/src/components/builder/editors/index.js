import AboutSectionEditor from './AboutSectionEditor';
import ScheduleSectionEditor from './ScheduleSectionEditor';
import SpeakersSectionEditor from './SpeakersSectionEditor';
import SponsorsSectionEditor from './SponsorsSectionEditor';
import VenueSectionEditor from './VenueSectionEditor';
import FaqsSectionEditor from './FaqsSectionEditor';

const SECTION_EDITORS = {
  about: AboutSectionEditor,
  schedule: ScheduleSectionEditor,
  speakers: SpeakersSectionEditor,
  sponsors: SponsorsSectionEditor,
  venue: VenueSectionEditor,
  faqs: FaqsSectionEditor,
};

export default SECTION_EDITORS;
