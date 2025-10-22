# Design Guidelines: Document Verification Application

## Design Approach

**Selected Approach:** Design System-Based (Government/Utility Focus)
**Justification:** This is a utility-focused application for official document verification. Priority is clarity, trust, and usability over visual flourish. Drawing inspiration from modern governmental digital services (GOV.UK, Estonia e-Residency, Romanian e-Government portals).

**Core Principles:**
- Maximum clarity and readability
- Trust through professional, consistent design
- Accessibility and multilingual support
- Progressive disclosure of information
- Clear visual feedback for actions

---

## Color Palette

### Light Mode (Primary)
**Primary Brand Color:** 186 75% 45% (Teal-blue - official, trustworthy)
**Secondary/Accent:** 200 85% 55% (Bright blue - interactive elements)
**Surface Background:** 0 0% 100% (Pure white)
**Card Borders:** 200 70% 50% (Blue borders for definition)
**Text Primary:** 220 15% 20% (Near-black for readability)
**Text Secondary:** 220 10% 45% (Gray for supporting text)
**Success State:** 140 60% 45% (Green for validation)
**Warning State:** 35 90% 55% (Amber for attention)
**Error State:** 0 70% 50% (Red for errors)

### Dark Mode
Not required for initial MVP - government applications typically use light mode for document clarity.

---

## Typography

**Primary Font:** Inter (via Google Fonts CDN)
**Secondary Font:** Roboto (fallback for Cyrillic/Romanian characters)

**Hierarchy:**
- **Page Title (H1):** 32px, Semi-bold (600), Letter-spacing -0.5px
- **Section Headers (H2):** 24px, Medium (500)
- **Card Headers (H3):** 18px, Medium (500)
- **Body Text:** 16px, Regular (400), Line-height 1.6
- **Button Text:** 16px, Medium (500), Letter-spacing 0.3px
- **Small/Supporting Text:** 14px, Regular (400)
- **Language Toggles:** 14px, Medium (500), Uppercase

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-6 to p-8
- Section spacing: mt-12, mb-16
- Button padding: px-8 py-4
- Card gaps: gap-6

**Container Strategy:**
- Max-width: 1200px for content (max-w-6xl)
- Service selection cards: max-w-md (centered)
- Responsive breakpoints: sm (640px), md (768px), lg (1024px)

**Grid System:**
- Service selection: Single column, centered cards
- Future blocks may use 2-column layouts for forms

---

## Component Library

### Navigation Elements
**Language Selector (Decorative):**
- Pills in top-right corner
- 40px × 32px each
- Border: 2px solid primary color
- Active state: filled with primary color, white text
- Inactive: transparent background, primary text
- Spacing: gap-2 between buttons

**Back Button (Decorative):**
- Icon-only button with left arrow
- 48px × 48px
- Positioned bottom-left with m-8
- Border: 2px solid primary color
- Hover: light background tint

### Primary Action Cards
**Service Selection Button:**
- Full-width card within max-w-md container
- Height: 80px minimum
- Border: 3px solid accent blue
- Background: white
- Border-radius: 12px (rounded-xl)
- Text: 18px, center-aligned, primary color
- Hover state: subtle scale (1.02) and shadow elevation
- Active state: slight background tint (primary 5% opacity)
- Cursor: pointer

**Placeholder Service Cards:**
- Same dimensions as active card
- Border: 2px dashed, gray-300
- Background: gray-50
- Opacity: 60%
- Cursor: not-allowed
- No hover effects

### Page Structure
**Header:**
- Height: 80px
- Contains language toggles (right-aligned)
- Background: white
- Bottom border: 1px solid gray-200

**Main Content Area:**
- Centered vertically and horizontally (min-h-screen, flex center)
- Page title: "Выбор услуги" centered above cards
- Margin-top: 24px from title to first card
- Gap between cards: 16px

**Footer Area:**
- Contains back arrow button
- Fixed positioning: bottom-8 left-8

---

## Interaction Patterns

**Button States:**
- Default: Clear borders, white background
- Hover: Scale 1.02, shadow-md, 200ms ease transition
- Active/Click: Scale 0.98, deeper shadow
- Focus: 3px outline in accent color with offset

**Navigation Flow:**
- Click on "Право на временное проживание" → transition to next screen
- Smooth fade transition: 300ms
- No page reload, SPA navigation

**Loading States:**
- When transitioning: subtle spinner in center
- Overlay: white 80% opacity

---

## Visual Enhancements

**Shadows:**
- Cards at rest: shadow-sm (subtle)
- Cards on hover: shadow-lg
- Modals/overlays: shadow-2xl

**Animations:** 
Minimal - only for:
- Button hover scale (transform: scale(1.02))
- Page transitions (fade)
- Focus states (outline appearance)

All animations: 200-300ms, ease-in-out

---

## Accessibility Requirements

- All interactive elements: minimum 44×44px touch target
- Color contrast ratios: AA compliance minimum (4.5:1 for text)
- Focus indicators: visible 3px outline on all interactive elements
- Keyboard navigation: full support with logical tab order
- ARIA labels: for decorative buttons, clarify their non-functional status
- Language: Support for Romanian, Russian, English display

---

## Responsive Behavior

**Mobile (< 640px):**
- Cards: full width minus 32px margin
- Language buttons: maintain visibility, reduce to 36px width
- Back button: 44px × 44px
- Title: 24px font size

**Tablet (640px - 1024px):**
- Cards: max-w-md, centered
- Maintain desktop spacing

**Desktop (> 1024px):**
- As specified in base layout
- Maximum card width: 448px

---

## Images

**No hero images required** for this utility-focused service selection screen. The interface prioritizes clarity and function over visual storytelling. Future blocks (like results) may include document preview thumbnails and status icons, but the service selection screen remains text and button-focused for maximum clarity and speed.