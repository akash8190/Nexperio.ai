import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Food from './pages/Food';
import Culture from './pages/Culture';
import StreetFood from './pages/StreetFood';
import Translator from './pages/Translator';
import Videos from './pages/Videos';
import Booking from './pages/Booking';

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/food" element={<Food />} />
            <Route path="/culture" element={<Culture />} />
            <Route path="/street-food" element={<StreetFood />} />
            <Route path="/translator" element={<Translator />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/booking" element={<Booking />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
