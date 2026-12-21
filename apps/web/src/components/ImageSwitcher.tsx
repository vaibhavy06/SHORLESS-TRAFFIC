"use client";

import React from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { ModifiedVehicleIllustration } from "@/components/illustrations/ModifiedVehicleIllustration";
import { CarExhaustIllustration } from "@/components/illustrations/CarExhaustIllustration";
import { TruckNoiseIllustration } from "@/components/illustrations/TruckNoiseIllustration";
import { BusNoiseIllustration } from "@/components/illustrations/BusNoiseIllustration";
import { ScooterIllustration } from "@/components/illustrations/ScooterIllustration";
import { TrafficPoliceIllustration } from "@/components/illustrations/TrafficPoliceIllustration";
import { TrafficStopIllustration } from "@/components/illustrations/TrafficStopIllustration";

interface ImageSwitcherProps {
  imageSrc?: string;
  fallbackComponent: React.ReactNode;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Component that displays an image if available, otherwise shows a fallback component.
 * This makes it easy to replace SVG illustrations with real images once they are sourced.
 */
export function ImageSwitcher({
  imageSrc,
  fallbackComponent,
  alt,
  width = 400,
  height = 300,
  className = "",
  priority = false,
}: ImageSwitcherProps) {
  // Currently set to always show fallback until real images are added
  // Set this to true after placing images in public/images/
  const useRealImages = false;

  if (useRealImages && imageSrc) {
    return (
      <div className={`relative ${className}`}>
        <Image
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          className="rounded-2xl"
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent rounded-2xl pointer-events-none" />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {fallbackComponent}
      <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent rounded-2xl pointer-events-none" />
    </div>
  );
}

/**
 * Wrapper for vehicle images that can be easily switched from SVG to real photos
 */
export function VehicleImage({
  type,
  className = "",
}: {
  type: "motorcycle" | "car" | "truck" | "bus" | "scooter";
  className?: string;
}) {
  const imageMap: Record<string, string | undefined> = {
    motorcycle: "/images/vehicles/motorcycle-exhaust-01.jpg",
    car: "/images/vehicles/car-exhaust-01.jpg",
    truck: "/images/vehicles/truck-noise-01.jpg",
    bus: "/images/vehicles/bus-noise-01.jpg",
    scooter: "/images/vehicles/scooter-exhaust-01.jpg",
  };

  const altMap: Record<string, string> = {
    motorcycle: "Motorcycle with modified exhaust system",
    car: "Car with aftermarket exhaust silencer",
    truck: "Truck with engine noise modifications",
    bus: "Bus with engine noise issues",
    scooter: "Scooter with modified exhaust",
  };

  const illustrationMap: Record<string, React.ReactNode> = {
    motorcycle: <ModifiedVehicleIllustration className="w-full h-auto" />,
    car: <CarExhaustIllustration className="w-full h-auto" />,
    truck: <TruckNoiseIllustration className="w-full h-auto" />,
    bus: <BusNoiseIllustration className="w-full h-auto" />,
    scooter: <ScooterIllustration className="w-full h-auto" />,
  };

  return (
    <ImageSwitcher
      imageSrc={imageMap[type]}
      fallbackComponent={illustrationMap[type]}
      alt={altMap[type]}
      className={className}
    />
  );
}

/**
 * Wrapper for traffic police images
 */
export function TrafficPoliceImage({
  type,
  className = "",
}: {
  type: "directing" | "stop" | "checkpoint" | "inspection";
  className?: string;
}) {
  const imageMap: Record<string, string | undefined> = {
    directing: "/images/traffic-police/officer-directing-01.jpg",
    stop: "/images/traffic-police/traffic-stop-01.jpg",
    checkpoint: "/images/traffic-police/checkpoint-01.jpg",
    inspection: "/images/traffic-police/vehicle-inspection-01.jpg",
  };

  const altMap: Record<string, string> = {
    directing: "Traffic police officer directing traffic",
    stop: "Traffic police stopping a vehicle for inspection",
    checkpoint: "Traffic police checkpoint",
    inspection: "Traffic police conducting vehicle inspection",
  };

  const illustrationMap: Record<string, React.ReactNode> = {
    directing: <TrafficPoliceIllustration className="w-full h-auto" />,
    stop: <TrafficStopIllustration className="w-full h-auto" />,
    checkpoint: <TrafficPoliceIllustration className="w-full h-auto" />,
    inspection: <TrafficPoliceIllustration className="w-full h-auto" />,
  };

  return (
    <ImageSwitcher
      imageSrc={imageMap[type]}
      fallbackComponent={illustrationMap[type]}
      alt={altMap[type]}
      className={className}
    />
  );
}
