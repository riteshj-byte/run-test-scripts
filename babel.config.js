// Babel lets Jest run modern JS (and would let you adopt ES-module `import`
// syntax in tests). We target the running Node version so nothing is
// down-compiled further than necessary.
//
// The reference suite also registered a custom `priority-annotation` Babel
// plugin to power its PRIORITY=p0,p1 test selection. That plugin is part of
// its operational machinery, so it is intentionally omitted here.
module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: { node: 'current' },
      },
    ],
  ],
};
