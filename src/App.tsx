import { Preloader } from './sections/Preloader';
import { Header } from './components/layout/Header';
import { MenuOverlay, SearchOverlay, WishlistDrawer, BagDrawer, Toast } from './components/layout/Overlays';
import { Hero } from './sections/Hero';
import { Statement } from './sections/Statement';
import { Collections } from './sections/Collections';
import { Explore } from './sections/Explore';
import { Craft } from './sections/Craft';
import { Signature } from './sections/Signature';
import { CustomStitching } from './sections/CustomStitching';
import { Story } from './sections/Story';
import { Closing } from './sections/Closing';
import { Footer } from './components/layout/Footer';

export function App() {
  return (
    <>
      <Preloader />
      <Header />
      <main id="main">
        <Hero />
        <Statement />
        <Collections />
        <Explore />
        <Craft />
        <Signature />
        <CustomStitching />
        <Story />
        <Closing />
      </main>
      <Footer />
      <MenuOverlay />
      <SearchOverlay />
      <WishlistDrawer />
      <BagDrawer />
      <Toast />
    </>
  );
}
