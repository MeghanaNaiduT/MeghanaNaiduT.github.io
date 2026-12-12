import AppRoutes from "./routes";
import Navbar from "./components/Navbar/Navbar";
import ParticleField from "./components/ParticleField/ParticleField";


function App() {
  return (
    <>
      <div className="global-background" aria-hidden="true" />
      <ParticleField />
      {/* Outside <Routes>, so the navbar stays on every page */}
      <Navbar />
      <AppRoutes />
    </>
  );
}

export default App;
