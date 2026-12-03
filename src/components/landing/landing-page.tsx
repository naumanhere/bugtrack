import { Navbar } from "./navbar/navbar";
import { Hero } from "./hero/hero";
import { About } from "./about/about";
import { Features } from "./features/features";
import { HowItWorks } from "./how-it-works/how-it-works";
import { AiAgent } from "./ai-agent/ai-agent";
import { TestingWorkspace } from "./testing-workspace/testing-workspace";
import { Benefits } from "./benefits/benefits";
import { Cta } from "./cta/cta";
import { Footer } from "./footer/footer";

export function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Features />
        <HowItWorks />
        <AiAgent />
        <TestingWorkspace />
        <Benefits />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
