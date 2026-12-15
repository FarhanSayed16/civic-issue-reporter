// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faTwitter, faInstagram, faLinkedin } from '@fortawesome/free-brands-svg-icons';

const Footer = () => {
  return (
    <footer className="bg-primary-dark text-white pt-12 pb-8 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="md:col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img src="/logo.png" alt="SwachhCity Logo" className="h-9 w-auto object-contain" />
              <span className="text-3xl font-display font-bold text-accent-light">SwachhCity</span>
            </Link>
            <p className="text-neutral-light text-sm max-w-md">
              Empowering communities to report and resolve environmental issues with transparency
              and accountability.
            </p>
            <p className="text-xs text-white/40 mt-3">
              Engineered by Farhan Sayed · All rights reserved
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/#team" className="text-neutral-light hover:text-white transition-colors duration-200">
                  Team
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-neutral-light hover:text-white transition-colors duration-200">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/#product" className="text-neutral-light hover:text-white transition-colors duration-200">
                  Product
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-neutral-light hover:text-white transition-colors duration-200">
                  Log in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-white/45">
              <li>Privacy (coming soon)</li>
              <li>Terms (coming soon)</li>
            </ul>
          </div>

          <div className="md:col-span-4 lg:col-span-1">
            <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-neutral-light hover:text-secondary-light transition-colors duration-200" aria-label="Facebook">
                <FontAwesomeIcon icon={faFacebook} size="2x" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-neutral-light hover:text-secondary-light transition-colors duration-200" aria-label="Twitter">
                <FontAwesomeIcon icon={faTwitter} size="2x" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-neutral-light hover:text-secondary-light transition-colors duration-200" aria-label="Instagram">
                <FontAwesomeIcon icon={faInstagram} size="2x" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-neutral-light hover:text-secondary-light transition-colors duration-200" aria-label="LinkedIn">
                <FontAwesomeIcon icon={faLinkedin} size="2x" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8 text-center text-sm text-white/40">
          <p>&copy; {new Date().getFullYear()} SwachhCity. Engineered by Farhan Sayed. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
