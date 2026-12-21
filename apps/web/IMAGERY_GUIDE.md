# SHORLESS Imagery Guide

## Overview

SHORLESS uses custom SVG illustrations to depict noise pollution from modified vehicles and traffic safety themes. These illustrations are designed to be:

- **Neutral and informational**: No specific people, license plates, or real incidents
- **Accessible**: Include descriptive alt text
- **Performant**: SVG format for fast loading and scalability
- **Consistent**: Match the existing civic technology design system

## Current Illustrations

### 1. ModifiedVehicleIllustration
- **Location**: `src/components/illustrations/ModifiedVehicleIllustration.tsx`
- **Description**: Motorcycle with modified exhaust system emitting sound waves
- **Usage**: Homepage (How SHORLESS Works section), Report page (category selection)
- **Key elements**:
  - Motorcycle silhouette with highlighted aftermarket exhaust
  - Sound waves visualizing noise pollution
  - Urban background setting
  - Color scheme: Navy background, cyan vehicle outline, lime-green exhaust highlighting

### 2. CarExhaustIllustration
- **Location**: `src/components/illustrations/CarExhaustIllustration.tsx`
- **Description**: Car with modified exhaust system emitting sound waves
- **Usage**: Homepage (Trust section), Report page (category selection)
- **Key elements**:
  - Car silhouette with aftermarket exhaust
  - Sound waves indicating noise output
  - Urban context
  - Same color scheme as motorcycle illustration

### 3. TrafficPoliceIllustration
- **Location**: `src/components/illustrations/TrafficPoliceIllustration.tsx`
- **Description**: Traffic police officer managing traffic
- **Usage**: Kanpur Help page (emergency section)
- **Key elements**:
  - Respectful officer silhouette with raised arm
  - Traffic light and road context
  - Professional presentation
  - Blue uniform color with badge detail

## Replacing with Real Images

When licensed or generated images become available, replace the SVG illustrations following these guidelines:

### Image Requirements

1. **Subject Matter**:
   - Modified motorcycles and cars with aftermarket exhausts
   - Traffic police in professional settings
   - Urban road contexts
   - No identifiable faces, license plates, or specific locations

2. **Style**:
   - Modern, clean civic technology aesthetic
   - Consistent with existing navy/lime/cyan color palette
   - Subtle gradients or overlays for text readability
   - High contrast for accessibility

3. **Technical**:
   - Optimized for web (max 200KB per image)
   - Responsive variants (mobile, tablet, desktop)
   - WebP format with PNG fallback
   - Alt text for accessibility

4. **Licensing**:
   - CC0, CC BY, or commercial license
   - No hotlinking to external sources
   - Store locally in `public/images/` directory

### Replacement Process

1. Place licensed images in `public/images/`
2. Update component imports from SVG to `<Image>` component (Next.js)
3. Add responsive sizes and optimization
4. Update alt text to describe actual image content
5. Test loading performance and accessibility

### Example Replacement

**Current (SVG):**
```tsx
import { ModifiedVehicleIllustration } from "@/components/illustrations/ModifiedVehicleIllustration";

<ModifiedVehicleIllustration className="w-full h-auto" />
```

**Replacement (Image):**
```tsx
import Image from "next/image";

<Image
  src="/images/modified-motorcycle-exhaust.jpg"
  alt="Motorcycle with modified exhaust system in urban setting"
  width={400}
  height={300}
  className="rounded-2xl"
  priority
/>
```

## Placeholder Component

The `ImagePlaceholder` component (`src/components/ImagePlaceholder.tsx`) can be used where images are needed but not yet available:

```tsx
<ImagePlaceholder
  width="100%"
  height="300px"
  alt="Alternative text"
  label="Image Title"
  description="What this image should show"
/>
```

## Accessibility

All images include:
- Descriptive alt text
- ARIA labels where appropriate
- High contrast ratios
- Support for screen readers

## Future Enhancements

Consider adding:
- Additional vehicle types (trucks, buses)
- Different urban contexts (residential, commercial, school zones)
- Day/night variants
- Interactive or animated elements
- User-submitted verified imagery (with consent)

## Notes

- Current SVG illustrations are copyright-free and generated
- They serve as professional placeholders until licensed images are acquired
- The design system ensures visual consistency across all imagery
- All illustrations respect privacy by avoiding identifiable elements
