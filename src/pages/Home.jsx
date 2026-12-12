import Hero from "../components/Hero/Hero";
import Quote from "../components/Quote/Quote";
import About from "../components/About/About";
import Projects from "../components/Projects/Projects";
import Skills from "../components/Skills/Skills";
import Achievements from "../components/Achievements/Achievements";
import Gallery from "../components/Gallery/Gallery";
import Contact from "../components/Contact/Contact";

export default function Home() {
    return (
        <>
            <Hero />
            <Quote />
            <About />
            <Projects />
            <Skills />
            <Achievements />
            <Gallery />
            <Contact />
        </>
    );
}
