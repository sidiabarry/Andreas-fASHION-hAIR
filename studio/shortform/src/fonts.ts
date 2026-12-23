import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-600-italic.css';
import '@fontsource/abril-fatface/latin-400.css';
import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/geist-mono/index.css';
import {continueRender, delayRender} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('Schriften');
  Promise.all(['500 80px "Cormorant Garamond"', 'italic 500 80px "Cormorant Garamond"', '600 80px "Cormorant Garamond"', 'italic 600 80px "Cormorant Garamond"',
    '400 80px "Abril Fatface"', '500 40px "Geist Variable"', '500 30px "Geist Mono Variable"'].map((f) => document.fonts.load(f, 'ÄÖÜäöüß€ Hamburg')))
    .then(() => continueRender(h));
}
