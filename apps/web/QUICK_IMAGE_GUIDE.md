# Quick Guide: Adding Real Images to SHORLESS

## What I've Done

I've set up the infrastructure to easily replace SVG illustrations with real photos from the internet. Currently, the SVG illustrations are showing as intended.

## How to Add Real Images

### Step 1: Download Licensed Images

Visit these free image sources:

1. **Unsplash** (https://unsplash.com)
   - Search: "traffic police", "motorcycle exhaust", "car exhaust"
   - License: Free to use
   - Download highest resolution

2. **Pexels** (https://pexels.com)
   - Search: "traffic cop", "modified car", "police vehicle"
   - License: Free to use
   - Download highest resolution

3. **Pixabay** (https://pixabay.com)
   - Search: "traffic police India", "motorcycle"
   - Check license (CC0 preferred)
   - Download highest resolution

### Step 2: Optimize Images

Use free online tools:
- **TinyPNG** (https://tinypng.com) - Compress to under 200KB
- **Squoosh** (https://squoosh.app) - Google's optimizer

### Step 3: Place Images in Directory

Create this structure:
```
public/images/
  vehicles/
    motorcycle-exhaust-01.jpg
    car-exhaust-01.jpg
    truck-noise-01.jpg
    bus-noise-01.jpg
    scooter-exhaust-01.jpg
  traffic-police/
    officer-directing-01.jpg
    traffic-stop-01.jpg
    checkpoint-01.jpg
    vehicle-inspection-01.jpg
```

### Step 4: Enable Real Images

Open `src/components/ImageSwitcher.tsx` and change:
```tsx
const useRealImages = false;  // Change to true
```

### Step 5: Refresh Browser

The images will now appear instead of SVGs!

## What's Already Set Up

✅ **ImageSwitcher Component** - Handles switching between SVGs and real photos
✅ **VehicleImage Component** - Easy wrapper for vehicle images
✅ **TrafficPoliceImage Component** - Easy wrapper for police images
✅ **Directory Structure** - `public/images/` ready for files
✅ **Comprehensive Guide** - `IMAGE_SOURCING_GUIDE.md` with detailed instructions

## Current Status

- **SVG Illustrations**: Currently showing (as intended)
- **Homepage**: 4 vehicle illustrations (motorcycle, car, truck, bus)
- **Report Page**: 4 vehicle illustrations (motorcycle, car, truck, scooter)
- **Kanpur Help**: 2 traffic police illustrations (directing, stop)

## Image Naming Convention

- `/images/vehicles/motorcycle-exhaust-01.jpg` → Replaces motorcycle SVG
- `/images/vehicles/car-exhaust-01.jpg` → Replaces car SVG
- `/images/vehicles/truck-noise-01.jpg` → Replaces truck SVG
- `/images/vehicles/bus-noise-01.jpg` → Replaces bus SVG
- `/images/vehicles/scooter-exhaust-01.jpg` → Replaces scooter SVG
- `/images/traffic-police/officer-directing-01.jpg` → Replaces directing SVG
- `/images/traffic-police/traffic-stop-01.jpg` → Replaces stop SVG

## Next Steps

1. Download 5-7 high-quality images from Unsplash or Pexels
2. Optimize them to under 200KB each
3. Place them in the `public/images/` directories
4. Edit `src/components/ImageSwitcher.tsx` - change `useRealImages = true`
5. Refresh the browser - images will appear!

## Important Notes

- Always check the license before using images
- Prefer CC0 (Public Domain) or Unsplash/Pexels licenses
- No attribution required for Unsplash/Pexels (but appreciated)
- Keep images under 200KB for fast loading
- Avoid images with identifiable faces or license plates
- Set `useRealImages = true` only after adding actual image files
