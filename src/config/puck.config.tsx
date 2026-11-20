import type { Config, Data } from "@measured/puck";
import { NavbarConfig, type NavbarProps } from "@/components/puck-blocks/Navbar";
import { HeroConfig, type HeroProps } from "@/components/puck-blocks/Hero";
import { ShowcaseHeroConfig, type ShowcaseHeroProps } from "@/components/puck-blocks/ShowcaseHero";
import { FeaturesConfig, type FeaturesProps } from "@/components/puck-blocks/Features";
import { GalleryConfig, type GalleryProps } from "@/components/puck-blocks/Gallery";
import { ProductGridConfig, type ProductGridProps } from "@/components/puck-blocks/ProductGrid";
import { ContactFormConfig, type ContactFormProps } from "@/components/puck-blocks/ContactForm";
import { FooterConfig, type FooterProps } from "@/components/puck-blocks/Footer";

type Components = {
  Navbar: NavbarProps;
  Hero: HeroProps;
  ShowcaseHero: ShowcaseHeroProps;
  Features: FeaturesProps;
  Gallery: GalleryProps;
  ProductGrid: ProductGridProps;
  ContactForm: ContactFormProps;
  Footer: FooterProps;
};

// No "use client": this config is also used by <Render> in server components.
export const puckConfig: Config<Components> = {
  categories: {
    Navigation: { components: ["Navbar"] },
    Hero: { components: ["Hero", "ShowcaseHero"] },
    Features: { components: ["Features"] },
    Gallery: { components: ["Gallery"] },
    Pricing: { components: ["ProductGrid"] },
    Contact: { components: ["ContactForm"] },
    Footer: { components: ["Footer"] },
    // Internal/admin-only blocks go here; hidden from client editors.
    admin: { title: "Admin only", components: [] },
  },
  components: {
    Navbar: NavbarConfig,
    Hero: HeroConfig,
    ShowcaseHero: ShowcaseHeroConfig,
    Features: FeaturesConfig,
    Gallery: GalleryConfig,
    ProductGrid: ProductGridConfig,
    ContactForm: ContactFormConfig,
    Footer: FooterConfig,
  },
};

export type PuckCategory = keyof NonNullable<typeof puckConfig.categories>;

// Categories a client (non-admin) may insert from. Navbar/Footer are pre-placed, not insertable.
export const CLIENT_CATEGORIES: PuckCategory[] = ["Hero", "Features", "Gallery", "Pricing", "Contact"];

export type PuckData = Data<Components>;
