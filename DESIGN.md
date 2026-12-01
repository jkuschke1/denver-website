# Design System: Denver Protective Service (version 2)

## 1. Visual theme and atmosphere

An established local security company, not a software startup. White carries most of every page, baby blue leads, light yellow marks urgency, and navy gives depth in the top bar, photo bands and footer. The look follows fr-inc.com: bold Arial headlines with tight tracking, bold capital labels with wide spacing, a short yellow rule under headlines, gray Open Sans text, real photography under navy shading, and plain, softly rounded shapes.

Version 2 removed what read as "software company" in version 1: pill buttons with arrow circles, the floating pill header, pastel feature cards with icon tiles, the bento grid, the stacking card deck, the scroll-scrubbed statement and the city marquee.

## 2. Color palette and roles

- **White** (#FFFFFF): the canvas.
- **Light Gray** (#F4F7FA): alternating section background.
- **Sky 50** (#EEF7FD): the reporting panel, icon circles, selected form choices.
- **Baby Blue** (#8CCBF0): primary. "Get a Free Quote" buttons, icon circles on photos, top borders on cards.
- **Baby Blue hover** (#6FBBE8).
- **Deep Blue** (#165A88): labels, icons and links on white, 7.4:1.
- **Light Yellow** (#FFF3C9): secondary. The fire watch band, urgent notes, the pricing panel.
- **Lamp Yellow** (#F9D56E): "Need Fire Watch Now?" buttons, rules and checks on navy.
- **Rule Yellow** (#F0C04A): the short rule under headlines on white.
- **Navy** (#0D2438): headlines, top bar, photo shading, the "what you can count on" band, footer.
- **Text** (#45525E): paragraphs, 8:1 on white.
- **Muted** (#5F6B77): secondary text, 5.5:1 on white.
- **Hairline** (#E2E8EE) and **Field border** (#7A8A99, 3.4:1 for inputs).

Navy text on baby blue is 9:1. Navy text on lamp yellow is 12:1.

## 3. Typography

- **Headlines**: `Roboto, Arial, sans-serif`, bold, tracking -0.03em on large sizes, line height 1.06 to 1.15. Most visitors see Arial Bold, as on fr-inc.com.
- **Text, navigation, labels and buttons**: Open Sans, self-hosted. Body 17px, line height 1.7.
- **Labels (eyebrows)**: Open Sans bold capitals, 15px, letter spacing 0.08em, deep blue on white, lamp yellow on navy.
- **Rule**: 56 x 4px, rounded, under every section headline.
- Display: clamp(2.5rem, 3.4vw + 1rem, 4.35rem). Section headings: clamp(2rem, 2.1vw + 1rem, 3.1rem).
- Phone numbers use the headline font and tabular figures.

## 4. Components

- **Buttons**: 54px tall, 6px corners, bold capital labels. Baby blue for quotes, lamp yellow for urgent fire watch, navy for calls, outline for secondary actions.
- **One label per intent**: "Get a Free Quote" for quotes, the phone number for calls, "Need Fire Watch Now?" for urgent fire watch.
- **Header**: navy top bar (area served, licensed and insured, 24/7 line), white sticky header with the logo, Services dropdown, Industries, About, the 24/7 number and the quote button. The dropdown is a simple list of the four services with one line each.
- **Hero**: the client's footage full screen behind navy shading, the value line, tap-to-call, both buttons, and the trust strip along the bottom.
- **Trust strip**: no icons and no solid band. A hairline across the top, hairline dividers between columns, small letter-spaced capital labels led by a short yellow rule, and plain white values. Multi-part values (insurance, established) sit on one line with dot separators on wide screens and stack one part per line on smaller ones.
- **Service tiles**: photo cards with navy shading, an icon circle, the service name, one line and "Learn more".
- **Inner page heroes**: a photo band with navy shading, breadcrumb, headline, rule, lede and actions; a facts bar sits underneath (hairline columns, letter-spaced capitals led by a short yellow rule, no icons, matching the trust strip).
- **Checklists**: icon circles on a vertical line that fills as you scroll.
- **Panels**: 14px corners. Cards and photos: 10px. Inputs: 6px.
- **Forms**: label above, help text below, error text below that. Errors clear while typing.

## 5. Layout principles

- 1240px content width plus responsive gutters. Section padding clamp(80px, 9vw, 136px).
- Home: video hero, who we are, service tiles, fire watch band, "what you can count on" band, industries grid, areas served, closing quote section with the 24/7 contact card.
- Service pages: photo hero, facts bar, who it's for, what's included, Denver rules (fire watch), how it's reported and how it's priced, FAQ, areas, other services, closing section.
- Everything collapses to one column under 1024px. Mobile has a sticky action bar (Call 24/7, Get a Free Quote).

## 6. Motion

- Lenis smooth scroll synced to GSAP's ticker (ported from the Artista site).
- Headlines split into characters and rise in with cubic-bezier(0.86, 0, 0.07, 1), 14ms stagger (the Artista signature). Rules draw in from the left.
- Reveals use IntersectionObserver, never scroll listeners.
- GSAP ScrollTrigger: the checklist line fills, and photos settle from a slight zoom.
- The hero video always autoplays, muted and looping, with no controls. Its poster frame sits underneath it while it loads.
- Pinned hero (1024px and wider): the hero stays put while the next section slides up over it with a soft top shadow. As it is covered, the video blurs (from 20% covered) and dims (from 45%), and the hero text eases back slightly, the same values as the Artista video section.
- Reduced motion: no smooth scroll, no reveals and no pinned hero. The hero video still plays because the client wants it always on.

## 7. Never do

- No em dashes or en dashes in visible copy.
- No prices or minimums. Quotes are based on time on property, and site assessments are free.
- No fabricated testimonials, stats, response times or certifications. Only facts the client supplied.
- No armed officers: the company uses observe-and-report techniques, with non-lethal options only as a last resort.
- No pill buttons, glass effects, neon glows or pure black.
