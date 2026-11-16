import GetStarted from "@spt/components/getStarted";
import BackToTopButton from "@spt/components/ui/backTotopBtn";
import { SHOW_ASSESSMENTS } from "@spt/utils/featureFlags";

import HomeAssessments from "./assessments/HomeAssessments";
import FeaturedHeroSection from "./featuredHeroSection";
import InstitutionSpoils from "./institutionSpoils";
import MostSubscribe from "./mostSubscribe";
import PromotedAdsCarousel from "./PromotedAdsCarousel";
import PromotedSpoils from "./PromotedSpoils ";
import SelfDev from "./selfDev";
import SkillsSpoils from "./skills";
import SpoilByCategory from "./spoilByCat";
import TrendingSpoil from "./trendingSpoils";

const HomePage = () => {
  return (
    <main>
      <FeaturedHeroSection />
      <SkillsSpoils />
      <section id="third-section">
        <PromotedSpoils />
      </section>
      <InstitutionSpoils />
      <SpoilByCategory />
      {SHOW_ASSESSMENTS && <HomeAssessments />}
      <MostSubscribe />
      <PromotedAdsCarousel />
      <SelfDev />
      <TrendingSpoil />
      <GetStarted contained />
      <BackToTopButton/>
    </main>
  );
};

export default HomePage;
