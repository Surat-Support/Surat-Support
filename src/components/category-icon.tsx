import React from "react";
import {
  Boxes,
  Building2,
  Warehouse,
  BrickWall,
  Truck,
  Drill,
  Layers,
  CircleDot,
  Wrench,
  Sliders,
  Cog,
  Flame,
  FlaskConical,
  PaintRoller,
  Zap,
  Activity,
  HardHat,
  FireExtinguisher,
  Forklift,
  Users,
  ShieldCheck,
  Sparkles,
  Droplets,
  Home,
  Hotel,
  Utensils,
  DraftingCompass,
  Recycle,
  ThermometerSnowflake,
  Fan,
  Grid3X3,
  Microscope,
  Cctv,
  Leaf,
  SprayCan,
  Package,
  Sun,
  Wind,
  TestTube2,
  Biohazard,
  Mountain,
  ScanLine,
  FileBarChart,
  FileCheck,
  Disc,
  Factory,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryMeta {
  Icon: LucideIcon;
  badgeClass: string;
  iconClass: string;
}

const CATEGORY_MAP: Record<string, CategoryMeta> = {
  // Heavy Steel, Construction & Structural
  "tmt bars": {
    Icon: Boxes,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "structural steel": {
    Icon: Building2,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "roofing sheets": {
    Icon: Warehouse,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    iconClass: "text-indigo-600 dark:text-indigo-400",
  },
  "cement & concrete": {
    Icon: BrickWall,
    badgeClass: "bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20",
    iconClass: "text-stone-600 dark:text-stone-400",
  },
  "rmc (ready mix concrete)": {
    Icon: Truck,
    badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
  "bricks & aac blocks": {
    Icon: BrickWall,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "gims pipe & tubes": {
    Icon: CircleDot,
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
  "gims sheet & plates": {
    Icon: Layers,
    badgeClass: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20",
    iconClass: "text-slate-600 dark:text-slate-400",
  },
  "ss pipe & plates": {
    Icon: Disc,
    badgeClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    iconClass: "text-sky-600 dark:text-sky-400",
  },
  "industrial hardware & fasteners": {
    Icon: Wrench,
    badgeClass: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
    iconClass: "text-zinc-600 dark:text-zinc-400",
  },
  "industrial valves & actuators": {
    Icon: Sliders,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "fabrication & machining": {
    Icon: Cog,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "industrial gases & cylinders": {
    Icon: Flame,
    badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    iconClass: "text-red-600 dark:text-red-400",
  },
  "chemicals & petrochemicals": {
    Icon: FlaskConical,
    badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  "industrial paints & coatings": {
    Icon: PaintRoller,
    badgeClass: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20",
    iconClass: "text-pink-600 dark:text-pink-400",
  },
  "electrical & switchgear": {
    Icon: Zap,
    badgeClass: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    iconClass: "text-yellow-600 dark:text-yellow-400",
  },
  "instrumentation & automation": {
    Icon: Activity,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  "safety & ppe equipment": {
    Icon: HardHat,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "fire fighting & safety systems": {
    Icon: FireExtinguisher,
    badgeClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    iconClass: "text-rose-600 dark:text-rose-400",
  },
  "logistics & heavy transport": {
    Icon: Truck,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "cranes & heavy equipment rental": {
    Icon: Forklift,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "manpower & labour contractors": {
    Icon: Users,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    iconClass: "text-indigo-600 dark:text-indigo-400",
  },
  "security & guard services": {
    Icon: ShieldCheck,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "housekeeping & facility management": {
    Icon: Sparkles,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  "water supply & ro plants": {
    Icon: Droplets,
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
  "rental warehouse & godown": {
    Icon: Warehouse,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "rental accommodation & labor colony": {
    Icon: Home,
    badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    iconClass: "text-purple-600 dark:text-purple-400",
  },
  "guest house & corporate hotels": {
    Icon: Hotel,
    badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  "industrial catering & canteen": {
    Icon: Utensils,
    badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
  "civil construction contractors": {
    Icon: DraftingCompass,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "scrap & metal recycling": {
    Icon: Recycle,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "insulation & refractory works": {
    Icon: ThermometerSnowflake,
    badgeClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    iconClass: "text-sky-600 dark:text-sky-400",
  },
  "industrial pumps & motors": {
    Icon: Fan,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "construction shuttering & scaffolding": {
    Icon: Grid3X3,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "plumbing & pipeline contractors": {
    Icon: Wrench,
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
  "testing, calibration & inspection": {
    Icon: Microscope,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    iconClass: "text-indigo-600 dark:text-indigo-400",
  },
  "it, cctv & telecom solutions": {
    Icon: Cctv,
    badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  "environment & waste management": {
    Icon: Leaf,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "pest control & fumigation": {
    Icon: SprayCan,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  "courier & cargo services": {
    Icon: Package,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "solar & renewable energy": {
    Icon: Sun,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "packaging materials & wooden pallets": {
    Icon: Boxes,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "air conditioning & ventilation": {
    Icon: Wind,
    badgeClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    iconClass: "text-sky-600 dark:text-sky-400",
  },
  "welding equipment & consumables": {
    Icon: Flame,
    badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
  "environmental clearance & gpcb compliance": {
    Icon: FileCheck,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "stack & ambient air monitoring": {
    Icon: Wind,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  "water & wastewater analysis lab": {
    Icon: TestTube2,
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
  "hazardous waste management & rule 9": {
    Icon: Biohazard,
    badgeClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    iconClass: "text-rose-600 dark:text-rose-400",
  },
  "coal, fuel & soil testing lab": {
    Icon: Mountain,
    badgeClass: "bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20",
    iconClass: "text-stone-600 dark:text-stone-400",
  },
  "product purity & chemical assay testing": {
    Icon: ScanLine,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    iconClass: "text-indigo-600 dark:text-indigo-400",
  },
  "environmental audit & monitoring (arc)": {
    Icon: FileBarChart,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },

  // Common Aliases & Short Names
  "water": {
    Icon: Droplets,
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
  "machinery": {
    Icon: Forklift,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "logistics & transport": {
    Icon: Truck,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "electrical": {
    Icon: Zap,
    badgeClass: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    iconClass: "text-yellow-600 dark:text-yellow-400",
  },
  "safety & ppe": {
    Icon: HardHat,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "chemicals": {
    Icon: FlaskConical,
    badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  "fabrication": {
    Icon: Cog,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "fabrication & engineering": {
    Icon: Cog,
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  "industrial hardware": {
    Icon: Wrench,
    badgeClass: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
    iconClass: "text-zinc-600 dark:text-zinc-400",
  },
  "industrial valves": {
    Icon: Sliders,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "manpower": {
    Icon: Users,
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    iconClass: "text-indigo-600 dark:text-indigo-400",
  },
  "housekeeping": {
    Icon: Sparkles,
    badgeClass: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
    iconClass: "text-teal-600 dark:text-teal-400",
  },
  "security force": {
    Icon: ShieldCheck,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "security & facility": {
    Icon: ShieldCheck,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  "petroleum & gas services": {
    Icon: Flame,
    badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    iconClass: "text-red-600 dark:text-red-400",
  },
  "rental warehouse": {
    Icon: Warehouse,
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  "guest house & hotels": {
    Icon: Hotel,
    badgeClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  "hospitality & food": {
    Icon: Utensils,
    badgeClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
};

// Fallback search by keyword if not exact match
function findCategoryMeta(name?: string): CategoryMeta | null {
  if (!name) return null;
  const clean = name.trim().toLowerCase();

  // 1. Direct match
  if (CATEGORY_MAP[clean]) {
    return CATEGORY_MAP[clean];
  }

  // 2. Keyword substring matching
  if (clean.includes("water") || clean.includes("ro plant")) return CATEGORY_MAP["water supply & ro plants"];
  if (clean.includes("steel") || clean.includes("tmt")) return CATEGORY_MAP["tmt bars"];
  if (clean.includes("crane") || clean.includes("equipment")) return CATEGORY_MAP["cranes & heavy equipment rental"];
  if (clean.includes("transport") || clean.includes("logistic") || clean.includes("trailer")) return CATEGORY_MAP["logistics & heavy transport"];
  if (clean.includes("electr") || clean.includes("panel") || clean.includes("switchgear")) return CATEGORY_MAP["electrical & switchgear"];
  if (clean.includes("safety") || clean.includes("ppe") || clean.includes("helmet")) return CATEGORY_MAP["safety & ppe equipment"];
  if (clean.includes("chemical") || clean.includes("solvent") || clean.includes("petro")) return CATEGORY_MAP["chemicals & petrochemicals"];
  if (clean.includes("fabricat") || clean.includes("machin") || clean.includes("lathe")) return CATEGORY_MAP["fabrication & machining"];
  if (clean.includes("valve") || clean.includes("actuator")) return CATEGORY_MAP["industrial valves & actuators"];
  if (clean.includes("pipe") || clean.includes("tube")) return CATEGORY_MAP["gims pipe & tubes"];
  if (clean.includes("sheet") || clean.includes("plate")) return CATEGORY_MAP["gims sheet & plates"];
  if (clean.includes("fire") || clean.includes("extinguish")) return CATEGORY_MAP["fire fighting & safety systems"];
  if (clean.includes("manpower") || clean.includes("labour") || clean.includes("worker")) return CATEGORY_MAP["manpower & labour contractors"];
  if (clean.includes("secur") || clean.includes("guard")) return CATEGORY_MAP["security & guard services"];
  if (clean.includes("clean") || clean.includes("housekeep")) return CATEGORY_MAP["housekeeping & facility management"];
  if (clean.includes("warehous") || clean.includes("godown")) return CATEGORY_MAP["rental warehouse & godown"];
  if (clean.includes("hotel") || clean.includes("guest house")) return CATEGORY_MAP["guest house & corporate hotels"];
  if (clean.includes("canteen") || clean.includes("catering") || clean.includes("food")) return CATEGORY_MAP["industrial catering & canteen"];
  if (clean.includes("civil") || clean.includes("construct")) return CATEGORY_MAP["civil construction contractors"];
  if (clean.includes("scrap") || clean.includes("recycle")) return CATEGORY_MAP["scrap & metal recycling"];
  if (clean.includes("pump") || clean.includes("motor")) return CATEGORY_MAP["industrial pumps & motors"];
  if (clean.includes("scaffold") || clean.includes("shutter")) return CATEGORY_MAP["construction shuttering & scaffolding"];
  if (clean.includes("plumb") || clean.includes("piping")) return CATEGORY_MAP["plumbing & pipeline contractors"];
  if (clean.includes("test") || clean.includes("calibrat") || clean.includes("inspect")) return CATEGORY_MAP["testing, calibration & inspection"];
  if (clean.includes("cctv") || clean.includes("telecom") || clean.includes("it ")) return CATEGORY_MAP["it, cctv & telecom solutions"];
  if (clean.includes("waste") || clean.includes("environ") || clean.includes("gpcb")) return CATEGORY_MAP["environment & waste management"];
  if (clean.includes("pest") || clean.includes("fumigat")) return CATEGORY_MAP["pest control & fumigation"];
  if (clean.includes("courier") || clean.includes("cargo")) return CATEGORY_MAP["courier & cargo services"];
  if (clean.includes("solar") || clean.includes("renewab")) return CATEGORY_MAP["solar & renewable energy"];
  if (clean.includes("packag") || clean.includes("pallet")) return CATEGORY_MAP["packaging materials & wooden pallets"];
  if (clean.includes("air cond") || clean.includes("hvac") || clean.includes("ventilat")) return CATEGORY_MAP["air conditioning & ventilation"];
  if (clean.includes("weld")) return CATEGORY_MAP["welding equipment & consumables"];
  if (clean.includes("gas") || clean.includes("cylinder")) return CATEGORY_MAP["industrial gases & cylinders"];
  if (clean.includes("paint") || clean.includes("coat")) return CATEGORY_MAP["industrial paints & coatings"];

  return null;
}

export interface CategoryIconProps {
  name?: string;
  icon?: string;
  className?: string;
  containerClassName?: string;
  variant?: "inline" | "badge" | "chip";
  strokeWidth?: number;
}

export function CategoryIcon({
  name,
  icon,
  className,
  containerClassName,
  variant = "inline",
  strokeWidth = 2,
}: CategoryIconProps) {
  // 1. If it's a data URL image or external image URL
  const isImage = typeof icon === "string" && (
    icon.startsWith("data:") ||
    icon.startsWith("http://") ||
    icon.startsWith("https://") ||
    icon.startsWith("/")
  );

  if (isImage) {
    if (variant === "badge") {
      return (
        <div
          className={cn(
            "h-11 w-11 rounded-xl flex items-center justify-center border border-border/80 bg-secondary/80 p-2 shadow-2xs shrink-0 transition-transform duration-200 group-hover:scale-105",
            containerClassName
          )}
        >
          <img src={icon} alt={name || "category"} className={cn("h-7 w-7 object-contain", className)} />
        </div>
      );
    }
    return <img src={icon} alt={name || "category"} className={cn("object-contain", className)} />;
  }

  // 2. Resolve matching Lucide SVG Icon
  const meta = findCategoryMeta(name);

  if (meta) {
    const { Icon, badgeClass, iconClass } = meta;

    if (variant === "badge") {
      return (
        <div
          className={cn(
            "h-11 w-11 rounded-xl flex items-center justify-center border shadow-2xs shrink-0 transition-all duration-200 group-hover:scale-105 group-hover:shadow-sm",
            badgeClass,
            containerClassName
          )}
        >
          <Icon className={cn("h-5 w-5", className || iconClass)} strokeWidth={strokeWidth} />
        </div>
      );
    }

    if (variant === "chip") {
      return (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-md p-1 border shadow-2xs shrink-0",
            badgeClass,
            containerClassName
          )}
        >
          <Icon className={cn("h-3.5 w-3.5", className || iconClass)} strokeWidth={strokeWidth} />
        </span>
      );
    }

    // Default inline
    return <Icon className={cn("shrink-0", className)} strokeWidth={strokeWidth} />;
  }

  // 3. Fallback: custom user-provided emoji if not default basic or factory icon
  const isGenericEmoji = !icon || icon === "📁" || icon === "⬜";
  if (!isGenericEmoji && typeof icon === "string") {
    if (variant === "badge") {
      return (
        <div
          className={cn(
            "h-11 w-11 rounded-xl flex items-center justify-center border border-border/80 bg-secondary/80 text-xl shadow-2xs shrink-0 transition-transform duration-200 group-hover:scale-105",
            containerClassName
          )}
        >
          <span>{icon}</span>
        </div>
      );
    }
    return <span className={cn("shrink-0 text-base leading-none", className)}>{icon}</span>;
  }

  // 4. Clean modern industrial fallback
  if (variant === "badge") {
    return (
      <div
        className={cn(
          "h-11 w-11 rounded-xl flex items-center justify-center border border-primary/20 bg-primary/10 text-primary shadow-2xs shrink-0 transition-transform duration-200 group-hover:scale-105",
          containerClassName
        )}
      >
        <Factory className={cn("h-5 w-5 text-primary", className)} strokeWidth={strokeWidth} />
      </div>
    );
  }

  return <Factory className={cn("shrink-0", className)} strokeWidth={strokeWidth} />;
}

