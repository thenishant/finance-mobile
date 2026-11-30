import {Ionicons} from "@expo/vector-icons";

type IconName = keyof typeof Ionicons.glyphMap;

const CATEGORY_MAP: Record<
    string,
    { icon: IconName; color: string }
> = {
    food: {icon: "restaurant", color: "#FBBF24"},
    grocery: {icon: "basket", color: "#4ADE80"},
    bills: {icon: "receipt", color: "#38BDF8"},
    travel: {icon: "airplane", color: "#A78BFA"},
    shopping: {icon: "cart", color: "#F472B6"},
    medical: {icon: "medkit", color: "#F87171"},
    home: {icon: "home", color: "#A3E635"},
    leisure: {icon: "game-controller", color: "#818CF8"},
    insurance: {icon: "shield-checkmark", color: "#22D3EE"},
    salary: {icon: "wallet", color: "#34D399"},
    alcohol: {icon: "beer", color: "#FB923C"},
    entertainment: {icon: "musical-notes", color: "#E879F9"},
    education: {icon: "school", color: "#FB7185"},
    transportation: {icon: "car", color: "#C084FC"},
};

// Vivid fallbacks for categories without a mapped colour. Each name
// hashes to a stable slot, so the same category keeps its colour.
const FALLBACK_PALETTE = [
    "#60A5FA",
    "#34D399",
    "#FBBF24",
    "#F472B6",
    "#A78BFA",
    "#22D3EE",
    "#FB7185",
    "#A3E635",
];

const fallbackColor = (name: string) => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
};

export const getCategoryMeta = (
    name: string,
): { icon: IconName; color: string } => {
    const key = name.toLowerCase();

    for (const k in CATEGORY_MAP) {
        if (key.includes(k)) {
            return CATEGORY_MAP[k];
        }
    }

    return {icon: "grid", color: fallbackColor(name)};
};