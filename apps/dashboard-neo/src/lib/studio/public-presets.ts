import type { InteractiveContent } from '@open-wa/schema/interactive';

type MessagePreset = {
  id: string;
  title: string;
  description: string;
  kind: 'booking' | 'reply' | 'list' | 'form';
  content: InteractiveContent;
};

export const messagePresets: MessagePreset[] = [
  {
    id: 'booking', title: 'Appointment confirmation', kind: 'booking',
    description: 'Confirm the time and location, and give the customer a link to manage their booking.',
    content: {
      type: 'booking', title: 'Appointment confirmed', body: 'Your bike fitting is booked.', buttonLabel: 'View appointment',
      booking: {
        startAt: '2027-01-12T14:00:00+00:00', endAt: '2027-01-12T14:30:00+00:00',
        location: 'North Street Cycles', managementUrl: 'https://example.com/bookings/123',
      },
    },
  },
  {
    id: 'order', title: 'Order update', kind: 'reply',
    description: 'Offer tracking and delivery help with two quick replies.',
    content: {
      type: 'buttons', body: 'Your order is on its way.', actions: [
        { type: 'reply', id: 'track_order', label: 'Track order' },
        { type: 'reply', id: 'delivery_help', label: 'Delivery help' },
      ],
    },
  },
  {
    id: 'support', title: 'Support menu', kind: 'list',
    description: 'Route customers to shipping, returns, or a person on your team.',
    content: {
      type: 'list', title: 'How can we help?', body: 'Pick a topic to get started.', buttonLabel: 'Choose a topic',
      sections: [{ title: 'Support', rows: [
        { id: 'shipping', title: 'Shipping' }, { id: 'return', title: 'Start a return' }, { id: 'team', title: 'Talk to our team' },
      ] }],
    },
  },
  {
    id: 'lead', title: 'Lead qualification', kind: 'form',
    description: 'Ask what someone needs and when they want to get started.',
    content: {
      type: 'form', title: 'Tell us what you need', body: 'Answer two quick questions and our team will follow up.',
      questions: [
        { type: 'singleSelect', id: 'purpose', label: 'What are you looking for?', options: [
          { id: 'demo', label: 'A demo' }, { id: 'quote', label: 'A quote' }, { id: 'advice', label: 'Advice' },
        ] },
        { type: 'singleSelect', id: 'timeline', label: 'When do you need it?', options: [
          { id: 'soon', label: 'This month' }, { id: 'later', label: 'Later' },
        ] },
      ],
    },
  },
];

export const findMessagePreset = (id: string | null | undefined) => messagePresets.find((preset) => preset.id === id);
