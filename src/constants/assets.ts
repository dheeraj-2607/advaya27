export const ASSETS = {
  logoCream: '/assets/aistudio/advaya_logo_cream_png_a8dd0c6c.png',
  logoCrimson: '/assets/aistudio/advaya_logo_crimson_png_95d6e634.png',
  buildingCutout: '/assets/aistudio/gec_idukki_building_cutout_png_47ad8b9d.png',
  heroBackdrop: '/src/assets/images/hero_advaya_backdrop_1798224229469.jpg',
  heroVideo: '/assets/aistudio/advaya1_bf132fb5.mp4',
} as const;

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/p/B8-u4wBHUbZ/?evlk=Zng1a2V2eDVsazRm',
  youtube: 'https://www.youtube.com/@advayagecidukki',
  email: 'mailto:advaya@gecidukki.ac.in',
  handle: '@advayagecidukki',
  emailAddress: 'advaya@gecidukki.ac.in',
} as const;

export const EVENT_TARGET_TIMESTAMP = new Date('2027-02-19T09:00:00Z').getTime();

export type AppRoute = 'home' | 'about';
