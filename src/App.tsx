import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PercentageCalculatorPage from './pages/PercentageCalculatorPage';
import SalesCalculatorPage from './pages/SalesCalculatorPage';
import HistoryPage from './pages/HistoryPage';
import AboutPage from './pages/AboutPage';
import ErrorBoundary from './components/ErrorBoundary';
import { NotificationProvider } from './components/ui/NotificationSystem';
import { THEME_COLORS } from './constants';

function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <Router>
          <div className={`min-h-screen ${THEME_COLORS.gray.bg50} flex flex-col`}>
            <Navbar />
            
            <main className="flex-1 container mx-auto px-4 py-8">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/percentage" element={<PercentageCalculatorPage />} />
                <Route path="/sales" element={<SalesCalculatorPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/about" element={<AboutPage />} />
              </Routes>
            </main>
            
            <Footer />
          </div>
        </Router>
      </NotificationProvider>
    </ErrorBoundary>
  );
}

export default App;
