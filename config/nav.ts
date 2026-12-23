import {
  ArrowLeftRight,
  Building2,
  CalendarDays,
  Crown,
  Heart,
  History,
  House,
  Newspaper,
  ShoppingBag,
  Table2,
  Trophy,
  Tv,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
}

/** Yuqori menyudagi asosiy bo'limlar */
export const MAIN_NAV: NavItem[] = [
  { href: "/news", label: "Yangiliklar", Icon: Newspaper },
  { href: "/matches", label: "O'yinlar", Icon: CalendarDays },
  { href: "/standings", label: "Jadval", Icon: Table2 },
  { href: "/squad", label: "Tarkib", Icon: Users },
  { href: "/stadium", label: "Stadion 3D", Icon: Building2 },
];

/** «Yana» ro'yxati — kompyuterda ochiladigan menyu, telefonda pastki oyna */
export const MORE_NAV: NavItem[] = [
  { href: "/history", label: "Klub tarixi", Icon: History },
  { href: "/trophies", label: "Kuboklar 3D", Icon: Trophy },
  { href: "/legends", label: "Afsonalar", Icon: Crown },
  { href: "/compare", label: "O'yinchilarni taqqoslash", Icon: ArrowLeftRight },
  { href: "/tomosha", label: "Qayerda ko'rish", Icon: Tv },
  { href: "/shop", label: "Do'kon", Icon: ShoppingBag },
  { href: "/support", label: "Qo'llab-quvvatlash", Icon: Heart },
];

export const FANCLUB: NavItem = { href: "/fanclub", label: "Fan-klub", Icon: UserPlus };

/** Telefondagi pastki panel (beshinchi tugma — «Yana») */
export const TAB_NAV: NavItem[] = [
  { href: "/", label: "Bosh", Icon: House },
  { href: "/matches", label: "O'yinlar", Icon: CalendarDays },
  { href: "/squad", label: "Tarkib", Icon: Users },
  { href: "/news", label: "Yangiliklar", Icon: Newspaper },
];

/** Joriy manzil shu bo'limga tegishlimi (ichki sahifalar ham kiradi) */
export function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
