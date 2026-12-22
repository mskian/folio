# Folio changelog

### Search descriptions

- Limited note descriptions to 160 whole words. The previous character limit could cut a word in half.
- Removed Markdown bullets and numbering from generated summaries. List items now read as separate sentences.
- Added missing full stops while preserving existing sentence punctuation.
- Updated the homepage description and documented how to override the summary for each note.
- Added tests for punctuation, multilingual text, empty values, code-only notes and truncation.

## Earlier updates

- Generated static HTML for MDX articles, paginated lists, tag directories and individual topics. Added canonical links and BlogPosting microdata.
- Fixed direct page requests with and without trailing slashes. Added a standalone 404 page with a home link and a noindex directive.
- Improved typography and validated note links. Supported links open in a new tab with `nofollow noopener noreferrer`.
- Split the browser bundle into shared React and router modules. Direct visits preload the relevant article or tag directory module.
- Removed React Query and added HTTP response tests for domain-root and GitHub Pages deployments.
