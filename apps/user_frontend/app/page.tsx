import type { Metadata } from "next";
import { HeroSection } from "../components/home/HeroSection";
import { StatsBar } from "../components/home/StatsBar";
import { TrendingSection } from "../components/home/TrendingSection";
import { SellSection } from "../components/home/SellSection";
import { StepsToSell } from "../components/home/StepsToSell";
import { CitiesSection } from "../components/home/CitiesSection";
import { PremiumSection } from "../components/home/PremiumSection";
import { WhyHelloFiSection } from "../components/home/WhyHellofiSection";
import { VideoTestimonialCarousel } from "../components/home/VideoTestimonialCarousel";
import { StoriesAndReviewsSection } from "../components/home/StoriesAndReviewsSection";
import { SEOContentSection } from "../components/home/SEOContentSection";
import { fetchHomeVideoStories } from "../lib/data/video-reviews";
import { HomeFAQSection } from "../components/home/HomeFAQSection";
import { JsonLd } from "../components/seo/JsonLd";
import { organizationData } from "../lib/seo/structuredData";
import { getPageMetadata, getPageSeo } from "../lib/data/seo.data";

export const generateMetadata = (): Promise<Metadata> => getPageMetadata("/");

export default async function HomePage() {
  const [stories, seo] = await Promise.all([
    fetchHomeVideoStories(),
    getPageSeo("/"),
  ]);

  return (
    <main className="pb-20 lg:pb-0">
      <JsonLd data={organizationData()} />
      <HeroSection h1={seo?.h1} />
      <StatsBar />
      <TrendingSection />
      <SellSection />
      <StepsToSell />
      <CitiesSection />
      <PremiumSection />
      <WhyHelloFiSection />
      <VideoTestimonialCarousel stories={stories} />
      <StoriesAndReviewsSection />
      <HomeFAQSection />
      <SEOContentSection />
    </main>
  );
}
