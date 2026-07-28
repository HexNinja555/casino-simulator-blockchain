// Centralised media asset configuration.
// Every image used across the platform is referenced from here so art can be
// swapped by an operator without touching component code.

export const mediaAssets = {
  heroes: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220969474_abc84f68.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220972603_5b440e66.jpg',
  ],
  slots: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220989501_6b7b162f.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220991204_1f11819d.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220991794_6b541bb7.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220992666_a039160d.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220994270_46d8f73a.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785220993300_35be5ad8.jpg',
  ],
  tables: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221021909_d4075282.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221019919_938b39f8.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221019890_35c437aa.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221024389_fe8ef09e.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221024839_a4cff798.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221025676_a346f942.jpg',
  ],
  originals: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221042284_b488cfbe.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221045727_a49b96d7.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221045177_6007d92b.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221047726_bd3b18fa.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221049614_075fbaf7.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221051183_b614a039.jpg',
  ],
  adventure: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221073903_a71b27e9.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221080464_e8cb6e07.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221117648_3ebde750.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221079530_7c7d2d03.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221079392_3da9972e.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221081823_728e7acc.jpg',
  ],
  vipTiers: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221136145_28d4d2bd.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221136748_7e782bf6.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221137451_bc4091ff.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221140265_ec32b769.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221138375_18c12c2a.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221141761_ee363d8c.jpg',
  ],
  promotions: [
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221172416_49640a58.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221173500_543ef164.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221173366_1fdb8eca.jpg',
    'https://d64gsuwffb70l.cloudfront.net/6a684ec61ff0ca42636b6e06_1785221173125_dfc3d910.jpg',
  ],
};

export const allGameArt = [
  ...mediaAssets.slots,
  ...mediaAssets.tables,
  ...mediaAssets.originals,
  ...mediaAssets.adventure,
];
