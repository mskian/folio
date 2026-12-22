# Changelog

All notable changes to Folio are documented in this file.

### 🚀 Core Architecture

- Implemented a custom static site generation pipeline.
- Integrated React, TypeScript, Vite and MDX.
- Added build-time rendering of individual pages.
- Implemented shared routing between static generation and browser rendering.
- Added support for static hosting without a production application server.
- Removed runtime database requirements.
- Improved separation between content processing, rendering and navigation.
- Preserved compatibility with GitHub Pages and Cloudflare Pages.

### 📄 Static Site Generation

- Generate complete HTML documents during production builds.
- Generate individual HTML files for every published MDX article.
- Generate paginated homepage HTML documents.
- Generate static tag directory pages.
- Generate dedicated topic listing pages.
- Generate a standalone 404 document.
- Include article content and metadata in the initial HTML response.
- Preserve readable content when JavaScript is disabled.
- Validate generated documents before completing the build.
- Detect incomplete article rendering.
- Reject unexpected executable scripts inside rendered article content.
- Support directory-based URLs with trailing slashes.
- Preserve compatibility with project subdirectory deployments.

### ⚛️ React Hydration

- Implemented React hydrateRoot for compatible static pages.
- Replaced unconditional client-side root rendering.
- Added shared router creation for browser and server environments.
- Added memory-based routing during static generation.
- Reuse existing HTML elements during initial page loading.
- Reduce unnecessary DOM reconstruction.
- Improve initial visual consistency.
- Reduce potential layout shifts during application initialization.
- Validate hydration compatibility before attaching React.
- Validate the presence of the application root.
- Validate the requested route against the generated page.
- Added fallback rendering for incompatible page states.
- Added recoverable hydration error reporting.
- Added initialization failure handling.
- Added retry support when application initialization fails.
- Preserve existing static content during compatible loading failures.
- Preserve browser-side scroll restoration.
- Prevent unnecessary inline scroll restoration scripts during static generation.
- Maintain compatibility with existing theme preferences.

### 📦 Metadata Catalog Optimization

- Introduced build-time metadata splitting.
- Removed the complete notes metadata catalog from the initial browser bundle.
- Separated article metadata from listing metadata.
- Include only the first listing page and topic summaries in the initial catalog.
- Generate lightweight metadata chunks for additional listing pages.
- Generate dedicated metadata chunks for topic pagination.
- Load article metadata together with the requested MDX module.
- Load pagination metadata on demand.
- Prevent unnecessary metadata downloads during initial homepage visits.
- Reduce JavaScript parsing requirements as the content collection grows.
- Preserve complete metadata access during static generation.
- Maintain article ordering and topic associations.
- Preserve article positions within global and filtered listings.
- Added metadata chunk availability checks.
- Added validation for malformed listing data.
- Added duplicate article detection within listing chunks.
- Added validation for unknown or inconsistent topic assignments.
- Added validation for article position boundaries.
- Preserve browser caching of dynamically imported metadata modules.

### 🗂️ Build-Generated Article Loaders

- Implemented build-generated slug-to-import mappings.
- Replaced the separate slug-to-filename lookup table.
- Removed redundant MDX filename references from the compiled article loader.
- Removed the secondary runtime filename-based import lookup.
- Generate direct lazy-loading functions for validated article slugs.
- Introduced a Vite virtual module for article imports.
- Use direct Map lookups for article resolution.
- Keep article loader code outside the initial homepage bundle.
- Preserve individual article code splitting.
- Preserve Vite dependency preloading.
- Validate article slugs before generating import mappings.
- Reject duplicate article slugs.
- Reject duplicate article file mappings.
- Reject invalid article filenames.
- Reject unsupported path separators and control characters.
- Reject filenames containing query or fragment delimiters.
- Safely serialize generated module paths.
- Support Unicode article slugs.
- Validate imported MDX component exports.
- Validate imported article metadata against requested slugs.
- Handle missing articles through the existing 404 flow.
- Handle failed module imports through the existing error interface.
- Support an empty article catalog.

### ⚡ JavaScript and Build Optimization

- Implemented Vite 8 Rolldown code splitting.
- Separated React and React DOM into shared browser chunks.
- Separated TanStack Router dependencies into a dedicated chunk.
- Added lazy loading for the tag directory.
- Added lazy loading for individual MDX articles.
- Added lazy loading for the article loader index.
- Added lazy loading for pagination metadata.
- Generate optimized production JavaScript assets.
- Generate hashed asset filenames for browser caching.
- Use the Vite build manifest to resolve generated module filenames.
- Preload matching article modules on direct article visits.
- Preload the article loader for direct note requests.
- Preload the tag directory module on direct tag page requests.
- Avoid preloading unrelated article modules on the homepage.
- Remove temporary build manifest data after static generation.
- Avoid unnecessary public file copying during server rendering builds.
- Disable unnecessary compressed-size reporting for server bundles.
- Avoid unnecessary Tailwind processing during server rendering builds.
- Restrict Tailwind source scanning to relevant project files.
- Debounce development server restarts when MDX files change.
- Remove redundant React Query caching.
- Remove unused QueryClient initialization.
- Use native module caching and router-level caching.
- Reduce unnecessary runtime dependencies.
- Preserve existing production build commands.

### 🔍 Search Engine Optimization

- Generate unique page titles during static builds.
- Generate article-specific meta descriptions.
- Generate canonical URLs for individual articles.
- Generate canonical URLs for paginated listings.
- Generate canonical URLs for topic pages.
- Generate canonical URLs for tag directory pages.
- Include article content directly in generated HTML.
- Preserve SEO metadata during client-side navigation.
- Add semantic HTML elements for article content.
- Add Schema.org BlogPosting microdata.
- Include article headline metadata.
- Include article publication dates.
- Include article section metadata.
- Include article description metadata.
- Include article body structured data.
- Add human-readable article URLs.
- Normalize Unicode article slugs.
- Support deployment-specific canonical origins.
- Support GitHub Pages project paths.
- Prevent invalid canonical URL configuration.
- Remove canonical metadata from generated error documents.
- Add noindex metadata to error pages.
- Improve homepage search descriptions.
- Preserve crawlable pagination links.

### 📝 Meta Description Processing

- Implemented automatic description extraction from MDX content.
- Added support for custom frontmatter descriptions.
- Prioritize valid custom descriptions over generated summaries.
- Remove leading Markdown list markers.
- Remove ordered list numbering.
- Remove unnecessary Markdown formatting.
- Exclude fenced code blocks from generated summaries.
- Exclude Markdown headings from generated summaries.
- Preserve readable Markdown link labels.
- Normalize repeated whitespace.
- Convert list items into readable sentences.
- Preserve meaningful punctuation.
- Automatically add missing full stops.
- Prevent duplicate sentence-ending punctuation.
- Limit descriptions to 160 whitespace-separated words.
- Avoid truncating individual words.
- Support multilingual descriptions, including Tamil.
- Handle empty and invalid description values.
- Fall back to the article title when no usable summary exists.
- Synchronize descriptions across static HTML and browser navigation.

### 🏷️ Tags and Pagination

- Added a dedicated tag directory.
- Added pagination for tag directory pages.
- Display up to 12 tags per directory page.
- Display up to six notes per listing page.
- Added dedicated topic listing URLs.
- Added pagination for individual topics.
- Display note counts for available topics.
- Prioritize active topics within the tag directory.
- Support custom topics with fallback icons.
- Prevent navigation to empty topics.
- Replace tag pagination text with Lucide arrow icons.
- Add accessible pagination labels.
- Add touch-friendly pagination controls.
- Disable previous navigation on the first page.
- Disable next navigation on the final page.
- Preserve the current page indicator.
- Validate requested page numbers.
- Reject invalid numeric page parameters.
- Reject negative, zero and out-of-range page numbers.
- Reject page numbers containing leading zeros.
- Preserve filtered navigation when returning from an article.
- Maintain compatibility with supported legacy query filters.
- Preserve pagination functionality during React hydration.

### 📖 MDX and Typography

- Improve typography for article content.
- Improve responsive font sizing.
- Improve heading hierarchy.
- Improve heading spacing and line height.
- Improve paragraph readability.
- Improve ordered and unordered list formatting.
- Improve nested list spacing.
- Improve inline code styling.
- Improve fenced code block presentation.
- Add horizontal scrolling for long code blocks.
- Improve blockquote styling.
- Improve table presentation and overflow handling.
- Improve image and video responsiveness.
- Improve horizontal rule spacing.
- Improve long-word and URL wrapping.
- Improve link visibility across supported themes.
- Preserve support for MDX components.

### 🔗 Article Link Handling

- Added automatic link processing for Markdown links.
- Added automatic processing for explicit MDX anchor elements.
- Added target="_blank" to supported article links.
- Added rel="nofollow noopener noreferrer" to supported article links.
- Validate link destinations before rendering.
- Support HTTP and HTTPS destinations.
- Support relative links and fragment identifiers.
- Support mailto and tel destinations.
- Reject unsupported URL protocols.
- Reject malformed percent encoding.
- Reject URLs containing embedded credentials.
- Reject unsafe control characters.
- Render invalid link destinations as plain text.
- Preserve normal navigation behaviour outside article content.
- Preserve existing client-side router navigation.

### 🛡️ Security and Validation

- Configure a restrictive Content Security Policy for supported hosting.
- Restrict JavaScript execution to same-origin resources.
- Restrict stylesheet loading to same-origin resources.
- Restrict font loading to same-origin resources.
- Disable embedded object resources.
- Restrict document base URLs.
- Prevent unauthorized iframe embedding through configured headers.
- Configure MIME sniffing protection.
- Configure a restrictive referrer policy.
- Restrict unnecessary camera, microphone and geolocation permissions.
- Preserve compatibility with external-script-only CSP configurations.
- Use React escaping for generated metadata and rendered text.
- Validate canonical origin configuration.
- Require valid HTTPS origins for configured canonical domains.
- Reject credentials in configured canonical origins.
- Reject unexpected canonical query strings and fragments.
- Validate required frontmatter fields.
- Validate article publication dates.
- Detect invalid calendar dates.
- Detect empty and duplicate article slugs.
- Validate article titles and topic values.
- Validate imported article components.
- Validate dynamically loaded metadata.
- Validate listing sizes and article positions.
- Document trusted MDX content requirements.

### 🎨 User Interface and Accessibility

- Maintain responsive desktop and mobile layouts.
- Preserve System, Light, Dark and AMOLED themes.
- Preserve browser theme preferences through localStorage.
- Support system color scheme changes.
- Synchronize theme changes across browser tabs.
- Improve theme compatibility during static rendering.
- Improve keyboard focus visibility.
- Improve interactive element accessibility.
- Add accessible labels to icon-based controls.
- Preserve semantic navigation elements.
- Improve mobile navigation and tag selection.
- Improve animation smoothness.
- Reduce initial animation movement.
- Respect reduced-motion preferences.
- Improve interaction feedback for supported pointer devices.
- Maintain consistent navigation and article layouts.

### 🚧 Error Handling and Stability

- Generate a standalone static 404 page.
- Include dedicated error page titles and descriptions.
- Add noindex directives to missing-page responses.
- Prevent homepage metadata from appearing on error pages.
- Return HTTP 404 responses for missing routes in production preview.
- Preserve theme support on static error pages.
- Remove unnecessary React bundles from production 404 documents.
- Provide navigation back to the homepage.
- Handle missing article modules.
- Handle invalid article metadata.
- Handle unavailable listing metadata.
- Handle invalid page requests.
- Handle failed dynamic imports.
- Handle application initialization failures.
- Provide retry controls for recoverable loading failures.
- Validate generated HTML template markers.
- Detect incomplete static rendering.
- Fail production builds when required modules are missing.
- Prevent invalid catalog entries from silently producing broken pages.

### 🐛 Bug Fixes

- Fixed homepage HTML appearing in View Source for individual articles.
- Fixed incorrect metadata on direct article requests.
- Fixed missing article content in generated HTML.
- Fixed incorrect canonical URLs on nested routes.
- Fixed trailing-slash and non-trailing-slash preview routing.
- Fixed GitHub Pages project-root routing without a trailing slash.
- Fixed inconsistent tag directory pagination.
- Fixed missing metadata on generated error documents.
- Fixed leading hyphens in generated meta descriptions.
- Fixed descriptions being truncated in the middle of words.
- Fixed duplicate sentence-ending punctuation in generated descriptions.
- Fixed unnecessary inline scroll restoration scripts during static rendering.
- Fixed redundant filename mappings in article loader bundles.
- Fixed unnecessary loading of complete article metadata on homepage visits.
- Fixed mismatched static and interactive rendering for hydration-compatible pages.

### 🧪 Testing and Quality Assurance

- Added automated canonical origin validation tests.
- Added automated count formatting tests.
- Added automated article URL validation tests.
- Added automated description extraction tests.
- Added automated description length tests.
- Added multilingual description validation tests.
- Added direct HTTP response verification.
- Added static HTML consistency checks.
- Added article metadata validation tests.
- Added listing metadata validation tests.
- Added duplicate article mapping tests.
- Added invalid filename and slug tests.
- Added generated import serialization tests.
- Added homepage dependency preload checks.
- Verified static HTML generation with 150 MDX notes.
- Verified all 25 listing pages in the 150-note benchmark.
- Verified article uniqueness across paginated listings.
- Verified React DOM reuse in Chromium.
- Verified client-side article navigation.
- Verified tag directory navigation.
- Verified lazy-loaded article modules.
- Verified GitHub Pages subdirectory compatibility.
- Verified domain-root hosting compatibility.
- Passed all 12 automated tests with both nine-note and 150-note builds.

### 📊 Performance Benchmark

| Metric | 9 Notes | 150 Notes |
|---|---:|---:|
| Generated HTML Files | 20 | 208 |
| Listing Pages | 2 | 25 |
| Initial JS Before Metadata Splitting | 107.1 KB | 114.8 KB |
| Initial JS After Metadata Splitting | 106.7 KB | 107.3 KB |
| Previous Article Loader | 2,272 B | 25,039 B |
| Optimized Article Loader | 1,703 B | 18,204 B |
| Previous Article Loader Gzip | 791 B | 4,453 B |
| Optimized Article Loader Gzip | 667 B | 3,506 B |
| Automated Tests | 12/12 | 12/12 |
| Production Build | Passed | Passed |

Initial JavaScript measurements use gzip compression and were
collected during the metadata splitting benchmark. Article loader
measurements were collected after implementing build-generated
slug loaders.

The benchmark used nine original notes and 141 additional synthetic
MDX notes. Performance may vary depending on hardware, content,
dependency versions and execution environment.

### 🌐 Deployment and Hosting

- Preserve GitHub Pages deployment support.
- Preserve Cloudflare Pages deployment support.
- Support custom domain configuration through SITE_URL.
- Support GitHub Pages deployment configuration through PAGES_URL.
- Generate deployment-aware asset paths.
- Generate deployment-aware canonical URLs.
- Support static hosting without a production Node.js process.
- Support long-term caching for hashed assets on configured hosts.
- Configure cache revalidation for the theme script.
- Preserve compatibility with static CDN delivery.
- Document custom error page configuration.
- Document static hosting and routing requirements.

### 📚 Documentation

- Updated project introduction and GitHub repository description.
- Added local development instructions.
- Added MDX content creation instructions.
- Added frontmatter configuration examples.
- Added custom SEO description examples.
- Added build and deployment instructions.
- Added static generation documentation.
- Added metadata processing documentation.
- Added architecture flowcharts.
- Added performance benchmark results.
- Added automated testing instructions.
- Added troubleshooting guidance.
- Documented article link behaviour.
- Documented hosting-specific configuration requirements.

### 🗑️ Removed

- Removed unnecessary React Query dependency.
- Removed redundant QueryClient initialization.
- Removed the obsolete src/lib/client.ts module.
- Removed complete article metadata from the initial browser bundle.
- Removed separate slug-to-filename runtime mappings.
- Removed redundant MDX filename references from article loader output.
- Removed unnecessary JavaScript bundles from production 404 pages.
- Removed unnecessary server-side Tailwind processing.
- Removed temporary production build manifests after rendering.

### ⚠️ Known Limitations

- MDX files must come from trusted sources because they can execute code.
- Static content changes require rebuilding and redeploying the website.
- Initial JavaScript size can grow with topic counts and chunk references.
- The article loader index grows with the number of published articles.
- Uncached navigation can require additional module requests.
- Full React hydration increases generated HTML size.
- Hosting-specific security headers require compatible hosting providers.
- Performance beyond 150 notes requires additional benchmarking.
- Live Core Web Vitals and production uptime have not been benchmarked.
- XML sitemap generation and Open Graph metadata are not yet implemented.

