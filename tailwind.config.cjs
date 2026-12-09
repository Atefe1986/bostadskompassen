/** Tailwind config for the Bostadskompassen prototype.
 *  Tokens follow the "Nordic Housing Compass" design system (see DESIGN.md).
 *  Previously this lived inline in each HTML file and ran via the Tailwind CDN. */
module.exports = {
  content: ['./iteration_1/**/*.html', './iteration_2/**/*.html', './iteration_2/assets/js/*.js'],
  theme: {
    extend: {
      colors: {
        brand: '#2D5A43', 'brand-dark': '#14422D', 'brand-mint': '#BCEECF',
        ink: '#1E2421', muted: '#414943', sand: '#F9F6F0', badge: '#F0EDE6',
        sage: '#8A9A86', 'sage-soft': '#D4E4CE', birch: '#D4A373', 'birch-ink': '#7A5226', 'birch-soft': '#FBF1E6',
        line: 'rgba(45,90,67,0.08)'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif']
      },
      fontSize: {
        h1: ['1.625rem', { lineHeight: '2.125rem', fontWeight: '700' }],
        h2: ['1.375rem', { lineHeight: '1.875rem', fontWeight: '600' }],
        h3: ['1.125rem', { lineHeight: '1.625rem', fontWeight: '600' }],
        'body-lg': ['1.0625rem', { lineHeight: '1.625rem' }],
        body: ['0.9375rem', { lineHeight: '1.375rem' }],
        'body-sm': ['0.8125rem', { lineHeight: '1.125rem' }],
        'label-lg': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '600' }],
        label: ['0.75rem', { lineHeight: '1rem', fontWeight: '600' }],
        'label-sm': ['0.6875rem', { lineHeight: '0.875rem', fontWeight: '500' }]
      },
      borderRadius: { sm: '0.25rem', DEFAULT: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem', full: '9999px' }
    }
  },
  plugins: []
};
