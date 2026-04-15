import Navbar     from '@/components/Navbar';
import Hero       from '@/components/Hero';
import Benefits   from '@/components/Benefits';
import Demo       from '@/components/Demo';
import WaitlistCTA from '@/components/WaitlistCTA';
import Footer     from '@/components/Footer';

export default function LandingPage() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Benefits />
      <Demo />
      <WaitlistCTA />
      <Footer />
    </main>
  );
}
