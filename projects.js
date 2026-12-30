/* To add a project, copy one block below. Images go in assets/ (16:10 works best). */
const PROJECTS = [
  {
    name: 'SaaS OdraMech',
    part: { en: 'Founder and CEO', pt: 'Fundador e CEO' },
    text: {
      en: 'A modern, next-generation system for auto repair shops and auto centers.',
      pt: 'Sistema moderno e geracional para oficinas mecânicas e auto centers.'
    },
    link: { url: 'https://odramech.com.br/', label: 'odramech.com.br' },
    images: [
      { src: 'assets/home-desktop.webp', en: ['Dashboard', 'The shop at a glance, with revenue and deliveries.'], pt: ['Painel', 'A oficina em uma tela, com faturamento e entregas.'] },
      { src: 'assets/quadro-desktop.webp', en: ['Shop board', 'Every car in its repair stage.'], pt: ['Quadro da oficina', 'Cada carro na sua etapa do conserto.'] },
      { src: 'assets/agenda-desktop.webp', en: ['Schedule', 'Who is coming in this week.'], pt: ['Agenda', 'Quem vem na semana.'] },
      { src: 'assets/checklist-carro.webp', en: ['Arrival checklist', 'Damage marked on the car drawing.'], pt: ['Checklist de chegada', 'Avarias marcadas no desenho do carro.'] }
    ]
  },
  {
    name: 'Dually Marmitaria',
    part: { en: 'Website', pt: 'Site' },
    text: { en: 'Website for a homemade meals and desserts brand.', pt: 'Site para uma marca de marmitas caseiras e docinhos.' },
    link: { url: 'https://duallymarmitaria.cloud/', label: 'duallymarmitaria.cloud' },
    images: [
      { src: 'assets/dually.webp', en: ['Home page', 'Orders go straight to WhatsApp.'], pt: ['Página inicial', 'O pedido vai direto para o WhatsApp.'] }
    ]
  },
  {
    name: 'VB Automotive',
    part: { en: 'Landing page', pt: 'Landing page' },
    text: { en: 'Landing page for an auto repair shop.', pt: 'Landing page para uma oficina mecânica.' },
    link: { url: 'https://vb-automotive.vercel.app/', label: 'vb-automotive.vercel.app' },
    images: [
      { src: 'assets/vb-automotive.webp', en: ['Home page', 'Services and direct contact with the shop.'], pt: ['Página inicial', 'Serviços e contato direto com a oficina.'] }
    ]
  }
];
