'use client';

import { useState, useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';

interface CVViewerProps {
  cvUrl?: string;
  fileName?: string;
  cvTitle?: string;
}

export default function CVViewer({ cvUrl, fileName, cvTitle = "CV" }: CVViewerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isOpen]);

  if (!cvUrl) {
    console.warn("CVViewer: No cvUrl provided", { cvUrl, fileName, cvTitle });
    return null;
  }

  // Extract extension from URL or default to pdf
  const getFileName = () => {
    if (fileName) {
      // Ensure .pdf extension
      return fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    }
    
    try {
      const url = new URL(cvUrl);
      const pathname = url.pathname;
      const lastSegment = pathname.split('/').pop() || '';
      
      // If it has an extension, use it
      if (lastSegment.includes('.')) {
        return lastSegment.endsWith('.pdf') ? lastSegment : `${lastSegment}.pdf`;
      }
    } catch (e) {
      // URL parsing failed, use default
    }
    
    // Default to PDF with title
    return `${cvTitle}.pdf`;
  };

  // Ensure PDF URL is properly formatted for viewing and downloading
  const getPDFViewUrl = () => {
    // For Cloudinary URLs, ensure optimal PDF viewing
    if (cvUrl.includes('cloudinary')) {
      // Add quality transformation and ensure PDF rendering
      const url = new URL(cvUrl);
      // If it already has transformation, don't duplicate
      if (!url.pathname.includes('/q_')) {
        // Cloudinary format: /c_scale,q_auto,w_1024 - but for PDFs, let's use simpler params
        return `${cvUrl}#toolbar=1&navpanes=0&scrollbar=1`;
      }
      return `${cvUrl}#toolbar=1&navpanes=0&scrollbar=1`;
    }
    return `${cvUrl}#toolbar=1&navpanes=0&scrollbar=1`;
  };

  const getPDFDownloadUrl = () => {
    // For Cloudinary URLs, ensure we get the PDF version
    if (cvUrl.includes('cloudinary')) {
      // If URL doesn't already have .pdf, try to add it
      if (!cvUrl.includes('.pdf') && !cvUrl.includes('?')) {
        return cvUrl;
      }
      return cvUrl;
    }
    return cvUrl;
  };

  const displayFileName = getFileName();

  return (
    <>
      {/* Global Styles for CV Modal - Override page scrollbar hiding */}
      {isOpen && (
        <style>{`
          body {
            overflow: hidden !important;
          }
          /* Ensure modal scrollbar is visible */
          iframe {
            scrollbar-width: auto !important;
          }
          /* Webkit scrollbar for modal iframe */
          iframe::-webkit-scrollbar {
            width: 12px;
          }
          iframe::-webkit-scrollbar-track {
            background: rgba(8, 8, 8, 0.9);
          }
          iframe::-webkit-scrollbar-thumb {
            background: rgba(6, 182, 212, 0.5);
            border-radius: 6px;
            border: 2px solid rgba(8, 8, 8, 0.9);
          }
          iframe::-webkit-scrollbar-thumb:hover {
            background: rgba(6, 182, 212, 0.8);
          }
        `}</style>
      )}
      
      {/* CV Button - Portfolio Theme - Enhanced Visibility */}
      <div className="w-full">
        <button
          onClick={() => setIsOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 border-2 border-[#06b6d4] text-[#06b6d4] hover:bg-[#06b6d4]/15 transition-all duration-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] hover:scale-105"
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: '0.9rem',
            fontWeight: '700',
            letterSpacing: '0.08em',
          }}
        >
          <FileText className="w-5 h-5" />
          <span>VIEW CV / DOWNLOAD</span>
        </button>
      </div>

      {/* Modal Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[9999]" 
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0,
            margin: 0,
            padding: 0,
            overflow: 'hidden'
          }}
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 40,
              margin: 0,
              padding: 0
            }}
          />

          {/* Modal Container */}
          <div
            className="fixed top-1/2 left-1/2 w-[95vw] h-[90vh] max-w-6xl z-50"
            style={{
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box'
            }}
          >
            {/* Header with close button */}
            <div
              className="bg-[#080808] border border-[#06b6d4] border-b-0 px-6 py-4 flex items-center justify-between flex-shrink-0"
              style={{
                borderColor: 'rgba(6, 182, 212, 0.3)',
              }}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5" style={{ color: '#06b6d4' }} />
                <h2
                  className="text-lg font-bold"
                  style={{
                    color: '#f0ede8',
                    fontFamily: "'Space Mono', monospace",
                    letterSpacing: '0.05em',
                  }}
                >
                  CV / RESUME
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={getPDFDownloadUrl()}
                  download={displayFileName}
                  className="p-2 hover:bg-[#06b6d4]/20 rounded transition-colors"
                  title="Download CV"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5" style={{ color: '#06b6d4' }} />
                </a>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-[#f0ede8]/10 rounded transition-colors"
                  title="Close"
                >
                  <X className="w-5 h-5" style={{ color: '#f0ede8' }} />
                </button>
              </div>
            </div>

            {/* PDF Viewer with Scrollbar */}
            <div
              className="flex-1 bg-[#080808] border border-[#06b6d4] border-t-0 border-b-0 overflow-auto"
              style={{
                borderColor: 'rgba(6, 182, 212, 0.3)',
                minHeight: '400px',
                /* Force scrollbar to show */
                scrollbarWidth: 'auto',
                scrollbarColor: 'rgba(6, 182, 212, 0.4) rgba(8, 8, 8, 0.8)'
              }}
            >
              {/* Webkit scrollbar styling */}
              <style>{`
                div[data-cv-viewer]::-webkit-scrollbar {
                  width: 10px;
                }
                div[data-cv-viewer]::-webkit-scrollbar-track {
                  background: rgba(8, 8, 8, 0.8);
                }
                div[data-cv-viewer]::-webkit-scrollbar-thumb {
                  background: rgba(6, 182, 212, 0.4);
                  border-radius: 5px;
                }
                div[data-cv-viewer]::-webkit-scrollbar-thumb:hover {
                  background: rgba(6, 182, 212, 0.6);
                }
              `}</style>
              <iframe
                src={getPDFViewUrl()}
                title="CV Viewer"
                className="w-full h-full border-0"
                style={{ 
                  backgroundColor: '#1a1a1a',
                  minHeight: '100%',
                  display: 'block'
                }}
              />
            </div>

            {/* Footer */}
            <div
              className="bg-[#080808] border border-[#06b6d4] border-t-0 px-6 py-3 flex items-center justify-between text-xs flex-shrink-0"
              style={{
                borderColor: 'rgba(6, 182, 212, 0.3)',
                color: 'rgba(240, 237, 232, 0.6)',
                fontFamily: "'Space Mono', monospace",
              }}
            >
              <span>{displayFileName}</span>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-1 border border-[#06b6d4]/50 text-[#06b6d4] hover:bg-[#06b6d4]/10 transition-colors text-xs"
                style={{ fontFamily: "'Space Mono', monospace" }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
