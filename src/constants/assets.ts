export const ASSETS = {
  logoCream:
    'https://lh3.googleusercontent.com/aida/ALJJyrBHzI-4MT0HNhNOcUSCp63DaCuZC_9FnuVE4kBZUX-mfnn6pNiikeqwiWFKfrWHEf1dFrecN8BvMwK9S1BFYv7BKiWRDa1CGAJniNC1dvrXDB-96szvZHg7veJP20edR8t5_SUrb9YjX7xch_UE5TOkCOFNrc37XzzeVAl1pvH9T0qxWgmAFiDTY1fCZD4ks-TI1pqy-56u5LhSTlRrVo2cXKceKQPcA_nreCdp_Z0Zn4B2jVIfi7Ro8yQ',
  logoCrimson:
    'https://lh3.googleusercontent.com/aida/ALJJyrD9HX16k7eSCmxQM_9IX_X9nSPZIyhbi6P5vXEK9nDMFuCFJHWOfOIDcxJq-mgYdzYnh76Fm7FnH0U76eET2gqZhtvm3oQfBusvqTXKhO_tFgNrnyxsqsX2U-ub8IZEJA-90pjhEQoqJhPcvmvN0yT5j0oLT59Puv10EAc5yYmDgTypkInAmqCZ3Hh3DWD4rQk_yTrfoy3mhuSwrhgi1mHMufE8h6YwFnPLz5MMZcFZaq-UXjBB85CtD7GKPvI',
  buildingCutout:
    'https://lh3.googleusercontent.com/aida/ALJJyrBAogjD13bzeByIogQAWZ3ed8VpeGyLXr3nU6m7_yQ4he7Wx_v7ll8IAEjI9633PMz7d9f0Y4aKgqqaBOkpQAewqyypusD46lX18GupFIKkxLkeRGQoycUjSlJbjtV0xy-bNCJizA9i9KD45cL-DbTV0RIWbjAZcM2lgegJKppdpsHXgjQ18qbVUGHmVA2LW8cshoRel5YtXPhl3H0W35LILHHdZqVVyHgLmfyeu4f0KsezdXKt1GqREovA-Z2PpLCiNEoZ',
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
