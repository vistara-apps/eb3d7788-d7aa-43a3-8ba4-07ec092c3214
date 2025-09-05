export const LANGUAGES = {
  en: 'English',
  es: 'Español'
} as const;

export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
  'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
  'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
  'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
  'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming'
];

export const INTERACTION_TYPES = [
  'traffic-stop',
  'home-search',
  'street-questioning',
  'arrest',
  'general'
] as const;

export const GENERAL_RIGHTS = {
  en: [
    'You have the right to remain silent',
    'You have the right to refuse searches',
    'You have the right to an attorney',
    'You have the right to record police interactions',
    'You have the right to ask if you are free to leave'
  ],
  es: [
    'Tienes derecho a permanecer en silencio',
    'Tienes derecho a rechazar registros',
    'Tienes derecho a un abogado',
    'Tienes derecho a grabar interacciones policiales',
    'Tienes derecho a preguntar si puedes irte'
  ]
};

export const EMERGENCY_SCRIPTS = {
  en: {
    remainSilent: "I am exercising my right to remain silent. I want to speak to a lawyer.",
    refuseSearch: "I do not consent to any searches. I am exercising my constitutional rights.",
    askToLeave: "Am I free to leave? If not, I am being detained against my will.",
    recording: "I am recording this interaction for my safety and yours."
  },
  es: {
    remainSilent: "Estoy ejerciendo mi derecho a permanecer en silencio. Quiero hablar con un abogado.",
    refuseSearch: "No consiento ningún registro. Estoy ejerciendo mis derechos constitucionales.",
    askToLeave: "¿Puedo irme? Si no, estoy siendo detenido contra mi voluntad.",
    recording: "Estoy grabando esta interacción por mi seguridad y la suya."
  }
};
