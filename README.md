# iTech Campus

Open index.html directly in a modern browser. The interactive robot requires internet access and WebGL to load the Spline viewer and scene. A local SVG illustration remains visible until the scene loads. No build or installation is required. The other HTML pages redirect to sections of index.html.

Edit the course cards and matching form options together. The contact form creates a draft in the visitor’s email app. The gallery uses AI-generated images in images/gallery. Replace these with authentic campus photography when available. The white robot shell uses the material shared by Shoulder_R on the pinned Spline viewer. Recheck it after changing the scene or viewer version. Verify statistics, testimonials and contact information with campus staff before publishing.

![Desktop preview](screenshot/desktop.png)
![Mobile preview](screenshot/mobile.png)

Course photos in images/courses are AI-generated illustrations of course subjects. They do not document actual campus facilities or students.

iTC Bot is a local, rule-based campus guide. It uses the course cards, contact details and FAQs in index.html. Update the course aliases and section previews in guide.js if changing the content. Chat messages remain in the current page and disappear on reload.
The hero banner in images/campus-banner.jpg is an AI-generated illustration of campus life.

## Campus highlights

Edit the articles inside `#highlights .stories` in index.html to publish announcements. Each slide has a local image, headline, short summary and link. Keep the first article marked `current` and the remaining articles marked `inert`. The controls are generated from the articles. The initial slides use existing site information and illustrative images. There is no live news feed.

Slides rotate every seven seconds while visible. Use the arrow buttons, keyboard arrows or a horizontal swipe to navigate. Reduced-motion mode starts with autoplay off.
Course photos have local SVG animation overlays in course-motion.js and course-motion.css. The animation coordinates match each 553 by 270 image. If replacing a photo, update its overlay or use a new filename for a static photo.
The About section uses an AI-generated workshop illustration. Its course count and duration range come from the catalog in index.html.
