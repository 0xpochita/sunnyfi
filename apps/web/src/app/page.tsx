import { Agents } from "@/presentation/landing/agents";
import { Cta } from "@/presentation/landing/cta";
import { Ecosystem } from "@/presentation/landing/ecosystem";
import { Faq } from "@/presentation/landing/faq";
import { Hero } from "@/presentation/landing/hero";
import { LaunchSteps } from "@/presentation/landing/launch-steps";
import { Markets } from "@/presentation/landing/markets";
import { SiteFooter } from "@/presentation/landing/site-footer";
import { SiteHeader } from "@/presentation/landing/site-header";
import { Reserves } from "@/presentation/landing/reserves";
import { WhyChoose } from "@/presentation/landing/why-choose";
import { YieldSources } from "@/presentation/landing/yield-sources";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Ecosystem />
        <WhyChoose />
        <LaunchSteps />
        <Markets />
        <Agents />
        <Reserves />
        <YieldSources />
        <Faq />
        <Cta />
      </main>
      <SiteFooter />
    </>
  );
}
