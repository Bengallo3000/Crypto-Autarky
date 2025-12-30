# Crypto Autarky Store - Design Guidelines

## Design Approach
**Reference-Based: Telegram Web/Desktop Interface**
This project explicitly follows Telegram's design language - clean, efficient, blue-accented interface optimized for information density and clarity.

## Core Design Principles
1. **Clarity over decoration** - Information-first, minimal embellishment
2. **Consistent blue accent** - Telegram's signature #0088cc blue as primary
3. **Card-based layout** - Elevated white cards on light gray background
4. **Functional aesthetics** - Every element serves a purpose

## Typography
- **Font Stack**: San Francisco (iOS), Segoe UI (Windows), Roboto (Android) - system font cascade
- **Weights**: Regular (400) for body, Semibold (600) for headers
- **Sizes**: 
  - Headers: 18px
  - Body: 14px  
  - Small/meta: 12px
- **Line Height**: 1.5 for readability

## Layout System
**Spacing Units**: Use Tailwind equivalents of 8px, 12px, 16px base units
- Section padding: p-4 (16px)
- Card margins: m-3 (12px)
- Component gaps: gap-2 to gap-4

**Grid**: Flexible product grid, centered, wraps responsively

## Color Palette
**Light Mode** (Primary):
- Primary Blue: #0088cc (CTAs, header, accents)
- Darker Blue: #0077b3 (hover states)
- Light Blue: #e6f2fa (backgrounds, subtle highlights)
- Background: #f0f0f0 (page bg)
- Card: #ffffff
- Text: #1c1e21 (primary), #707579 (secondary)
- Border: #e0e0e0

**Dark Mode** (Available):
- Inverted palette maintaining blue accent
- Background: #121212, Cards: #1e1e1e
- Text: #e4e6eb

## Component Library

### Header
- Sticky blue bar with white text
- Logo (32px height) + shop title on left
- Minimal navigation links (Terms, FAQ, Contact) + cart icon right
- Subtle shadow for depth

### Product Cards
- White rounded cards (14px radius)
- Product image top (no decorative elements)
- Title, description, price stacked
- "Add to Cart" button bottom, full-width, blue

### Cart/Modal Overlays
- Centered overlay with backdrop blur
- White card container, rounded corners
- Clear close button top-right

### Footer
- Simple text bar, white background
- Copyright + brief policy statement
- Subtle gray text

### Buttons
- Primary: Blue fill (#0088cc), white text, 8px padding, 6px radius
- On hover: Slightly darker blue (#0077b3)
- Disabled: 50% opacity

### Forms
- Clean input fields with subtle borders
- Blue focus states
- Helper text in gray
- Validation states with color coding

## Visual Effects
- **Shadows**: Subtle, soft (0 2px 10px rgba(0,0,0,0.08))
- **Borders**: Minimal, light gray dividers
- **Transitions**: 0.2s ease for interactive elements
- **Animations**: None - static, efficient interface

## Images
**Product Images Only** - functional, no decorative imagery
- Square aspect ratio preferred
- Clean white/transparent backgrounds
- Centered in cards
- No hero image - header goes straight to products

## Responsive Behavior
- Single column mobile (<768px)
- 2-column tablet (768-1024px)  
- 3-4 column desktop (>1024px)
- Touch-friendly tap targets (minimum 44px)

## Accessibility
- High contrast ratios (WCAG AA minimum)
- Clear focus indicators
- Semantic HTML structure
- Screen reader friendly labels

**Key Insight**: This is a utility-first e-commerce interface prioritizing trust, clarity, and transaction efficiency over visual flair. The Telegram aesthetic signals privacy-consciousness and technical competence to the crypto-savvy target audience.