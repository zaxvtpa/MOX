import autoprefixer from 'autoprefixer';
import sortMediaQueries from 'postcss-sort-media-queries';

export default {
  plugins: [
    autoprefixer(),
    // собирает все @media в конец файла и сортирует «от мобильного к большому»
    sortMediaQueries({ sort: 'mobile-first' }),
  ],
};
