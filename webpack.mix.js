const mix = require('laravel-mix');

mix.js('resources/js/app.js', 'public/js')
    .js('resources/js/page/home.js', 'public/js/page')
    .js('resources/js/page/history.js', 'public/js/page')
    .js('resources/js/components/navbar.js', 'public/js/components')
    .js('resources/js/page/input-issue.js', 'public/js/page')
    .js('resources/js/page/analysis.js', 'public/js/page')
    .postCss('resources/css/page/home.css', 'public/css', [])
    .postCss('resources/css/page/history.css', 'public/css', [])
    .postCss('resources/css/page/input-issue.css', 'public/css', [])
    .postCss('resources/css/page/analysis.css', 'public/css', []);
