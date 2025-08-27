import { Search, Menu, Globe, User } from "lucide-react";
import { useState } from "react";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-bps-navy text-white shadow-lg">
      {/* Top Bar */}
      <div className="border-b border-bps-navy-dark">
        <div className="bps-container">
          <div className="flex items-center justify-between py-2 text-sm">
            <div className="flex items-center space-x-4">
              <span className="hidden md:inline">Badan Pusat Statistik</span>
              <span className="md:hidden">BPS</span>
            </div>
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-1 hover:text-bps-blue-light transition-colors">
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">ID</span>
              </button>
              <button className="flex items-center space-x-1 hover:text-bps-blue-light transition-colors">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Login</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bps-container">
        <div className="flex items-center justify-between py-4">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <div className="w-6 h-6 bg-bps-navy rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">BPS</span>
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold hidden md:block">
                  SISTEM VISUALISASI DATA
                </h1>
                <h1 className="text-lg font-bold md:hidden">
                  VISUALISASI DATA
                </h1>
                <p className="text-bps-blue-light text-sm hidden sm:block">
                  Portal Analisis Data Statistik
                </p>
              </div>
            </div>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:flex items-center space-x-8">
            <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
              Beranda
            </a>
            <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
              Produk
            </a>
            <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
              Layanan
            </a>
            <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
              Informasi Publik
            </a>
          </nav>

          {/* Search and Mobile Menu */}
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-bps-navy-dark rounded-md transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <button 
              className="lg:hidden p-2 hover:bg-bps-navy-dark rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-bps-navy-dark py-4">
            <nav className="flex flex-col space-y-3">
              <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
                Beranda
              </a>
              <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
                Produk
              </a>
              <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
                Layanan
              </a>
              <a href="#" className="hover:text-bps-blue-light transition-colors font-medium">
                Informasi Publik
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
