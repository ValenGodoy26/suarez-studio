import { useEffect, useState } from "react";
import api, { resolveAssetUrl } from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import HeroSection from "../components/HeroSection.jsx";
import AboutSection from "../components/AboutSection.jsx";
import ServicesSection from "../components/ServicesSection.jsx";
import GallerySection from "../components/GallerySection.jsx";
import WhyChooseSection from "../components/WhyChooseSection.jsx";
import BookingSection from "../components/BookingSection.jsx";
import Footer from "../components/Footer.jsx";
import FloatingBookingButton from "../components/FloatingBookingButton.jsx";

const fallbackServices = [
  {
    id: 1,
    name: "Corte",
    description:
      "Cortes modernos adaptados a tu estilo. Fade, degradado, tijera o máquina.",
    price: 5000,
    durationMinutes: 45,
  },
  {
    id: 2,
    name: "Barba",
    description:
      "Perfilado, recorte y diseño de barba con terminación cuidada y prolija.",
    price: 3500,
    durationMinutes: 30,
  },
  {
    id: 3,
    name: "Combo",
    description:
      "Corte + barba para una experiencia completa y un look impecable.",
    price: 7500,
    durationMinutes: 60,
  },
];

const fallbackGallery = [
  {
    id: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?q=80&w=1200&auto=format&fit=crop",
    alt: "Corte moderno 1",
  },
  {
    id: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=1200&auto=format&fit=crop",
    alt: "Corte moderno 2",
  },
  {
    id: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1200&auto=format&fit=crop",
    alt: "Barba y perfilado",
  },
];

const fallbackSettings = {
  site_name: "Suarez Studio",
  site_tagline:
    "Cortes modernos. Estilo urbano. Una experiencia cuidada desde que entrás hasta que salís.",
  hero_badge: "Barbería urbana premium",
  hero_cta_primary: "Reservar turno",
  hero_cta_secondary: "Ver trabajos",
  address_line_1: "Av. Corrientes 1234",
  address_line_2: "Concordia, Entre Ríos",
  business_hours_week: "Lun a Vie: 10:00 - 20:00",
  business_hours_sat: "Sáb: 10:00 - 18:00",
  instagram_url: "https://www.instagram.com/nahuebarbber/",
  whatsapp_url: "https://wa.me/5490000000000",
  footer_text:
    "Barbería urbana premium con identidad, detalle y estilo moderno.",
};

function normalizeSettings(settings = {}) {
  return { ...fallbackSettings, ...(settings || {}) };
}

export default function PublicHome() {
  const [servicesRaw, setServicesRaw] = useState(fallbackServices);
  const [gallery, setGallery] = useState(fallbackGallery);
  const [settings, setSettings] = useState(fallbackSettings);

  useEffect(() => {
    async function loadData() {
      const [servicesRes, galleryRes, settingsRes] = await Promise.allSettled([
        api.get("/services"),
        api.get("/gallery"),
        api.get("/settings/public"),
      ]);

      if (servicesRes.status === "fulfilled") {
        const servicesData = Array.isArray(servicesRes.value.data)
          ? servicesRes.value.data.map((item) => ({
              id: item.id,
              name: item.name,
              description: item.description,
              price: Number(item.price || 0),
              durationMinutes: Number(item.durationMinutes || 45),
            }))
          : [];

        if (servicesData.length) setServicesRaw(servicesData);
      } else {
        console.error("Error cargando servicios:", servicesRes.reason);
      }

      if (galleryRes.status === "fulfilled") {
        const galleryData = Array.isArray(galleryRes.value.data)
          ? galleryRes.value.data.map((item) => ({
              id: item.id,
              imageUrl: resolveAssetUrl(item.imageUrl),
              alt: item.title || "Trabajo Suarez Studio",
              title: item.title || "Trabajo Suarez Studio",
              subtitle: item.subtitle || "Suarez Studio",
            }))
          : [];

        if (galleryData.length) setGallery(galleryData);
      } else {
        console.error("Error cargando galería:", galleryRes.reason);
      }

      if (settingsRes.status === "fulfilled") {
        setSettings(normalizeSettings(settingsRes.value?.data?.settings));
      } else {
        console.error("Error cargando settings públicos:", settingsRes.reason);
        setSettings(fallbackSettings);
      }
    }

    loadData();
  }, []);

  const servicesCards = servicesRaw.map((item) => ({
    id: item.id,
    title: item.name,
    description: item.description,
    price: `Desde $${Number(item.price || 0).toLocaleString("es-AR")}`,
  }));

  return (
    <div className="site-shell landing-v3">
      <Navbar siteName={settings.site_name} />
      <HeroSection
        siteName={settings.site_name}
        heroBadge={settings.hero_badge}
        heroText={settings.site_tagline}
        heroCtaPrimary={settings.hero_cta_primary}
        heroCtaSecondary={settings.hero_cta_secondary}
      />
      <AboutSection />
      <ServicesSection services={servicesCards} />
      <GallerySection items={gallery} />
      <WhyChooseSection />
      <BookingSection
        services={servicesRaw}
        addressLine1={settings.address_line_1}
        addressLine2={settings.address_line_2}
        businessHoursWeek={settings.business_hours_week}
        businessHoursSat={settings.business_hours_sat}
      />
      <Footer
        siteName={settings.site_name}
        footerText={settings.footer_text}
        addressLine2={settings.address_line_2}
        businessHoursWeek={settings.business_hours_week}
        businessHoursSat={settings.business_hours_sat}
        instagramUrl={settings.instagram_url}
      />
      <FloatingBookingButton />
    </div>
  );
}