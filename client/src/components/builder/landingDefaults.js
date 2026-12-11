export const SECTION_CATALOG = {
  about: {
    type: 'about',
    label: 'About',
    description: 'Overview and story of the event',
    defaultData: {
      title: 'About This Event',
      content: 'Share what attendees will learn, build, and experience.',
      image: '',
    },
  },
  schedule: {
    type: 'schedule',
    label: 'Schedule',
    description: 'Agenda sessions and timings',
    defaultData: {
      title: 'Event Schedule',
      items: [
        {
          time: '09:30 - 10:15',
          title: 'Registration & Opening Keynote',
          description: 'Welcome remarks and event kickoff.',
          speaker: '',
        },
      ],
    },
  },
  speakers: {
    type: 'speakers',
    label: 'Speakers',
    description: 'Featured speakers and hosts',
    defaultData: {
      title: 'Speakers',
      items: [
        {
          name: 'Speaker Name',
          role: 'Principal Engineer',
          company: 'Tech Corp',
          bio: 'Industry practitioner sharing practical lessons.',
          avatar: '',
        },
      ],
    },
  },
  sponsors: {
    type: 'sponsors',
    label: 'Sponsors',
    description: 'Partners and community sponsors',
    defaultData: {
      title: 'Sponsors & Partners',
      items: [
        {
          name: 'Community Partner',
          tier: 'Gold',
          logo: '',
          website: '',
        },
      ],
    },
  },
  venue: {
    type: 'venue',
    label: 'Venue',
    description: 'Location, address and directions',
    defaultData: {
      title: 'Venue & Directions',
      name: '',
      address: '',
      mapUrl: '',
      instructions: '',
    },
  },
  faqs: {
    type: 'faqs',
    label: 'FAQs',
    description: 'Frequently asked questions',
    defaultData: {
      title: 'Frequently Asked Questions',
      items: [
        {
          question: 'Is this event free to attend?',
          answer: 'Yes! Registration is completely free.',
        },
      ],
    },
  },
  contact: {
    type: 'contact',
    label: 'Contact',
    description: 'Support email, phone & links',
    defaultData: {
      title: 'Contact Organizers',
      email: '',
      phone: '',
      website: '',
      socialLinks: {},
    },
  },
};

export const normalizeSectionsOrder = (sections = []) =>
  sections.map((section, idx) => ({
    ...section,
    order: idx + 1,
  }));

export const buildDefaultLandingTemplate = (event) => ({
  template: 'modern',
  theme: {
    primaryColor: '#4f46e5',
    fontFamily: 'Plus Jakarta Sans',
    background: '#ffffff',
  },
  hero: {
    heading: event?.name || 'Upcoming Event',
    subheading:
      (event?.description || '').slice(0, 200) ||
      'Join us for an unforgettable gathering of builders and learners.',
    bannerImage: event?.banner || '',
  },
  highlights: ['Free Entry', 'Live Q&A', 'Networking'],
  sections: [
    {
      id: 'about-default',
      type: 'about',
      enabled: true,
      order: 1,
      data: {
        title: 'About the Event',
        content:
          event?.description ||
          'Discover key sessions, hands-on insights, and community connections.',
        image: '',
      },
    },
    {
      id: 'schedule-default',
      type: 'schedule',
      enabled: true,
      order: 2,
      data: {
        title: 'Schedule',
        items: [
          {
            time: `${event?.startTime || '09:00'} - ${event?.endTime || '17:00'}`,
            title: 'Main Program',
            description: 'Doors open, keynote, and interactive sessions.',
            speaker: event?.organizer?.name || '',
          },
        ],
      },
    },
    {
      id: 'venue-default',
      type: 'venue',
      enabled: true,
      order: 3,
      data: {
        title: 'Venue',
        name: event?.venue || 'Main Venue',
        address: event?.venue || '',
        mapUrl: '',
        instructions:
          event?.mode === 'online'
            ? 'Join details will be shared in your confirmation email.'
            : 'Please carry your Registration ID for check-in at the entrance.',
      },
    },
    {
      id: 'faqs-default',
      type: 'faqs',
      enabled: true,
      order: 4,
      data: { ...SECTION_CATALOG.faqs.defaultData },
    },
    {
      id: 'contact-default',
      type: 'contact',
      enabled: true,
      order: 5,
      data: {
        title: 'Contact',
        email: event?.contact?.email || event?.organizer?.email || '',
        phone: event?.contact?.phone || event?.organizer?.phone || '',
        website: '',
        socialLinks: {},
      },
    },
  ],
});
