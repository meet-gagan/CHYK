import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GeneralEnquiryPopup } from './GeneralEnquiryPopup';
import './FloatingGeneralEnquiry.css';

/**
 * Fixed floating General Enquiries button and corner popup widget.
 * Auto-opens for 10 seconds on initial visit unless already submitted.
 */
export const FloatingGeneralEnquiry = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAutoOpened, setIsAutoOpened] = useState(false);
  const autoCloseTimerRef = useRef(null);

  useEffect(() => {
    try {
      const alreadySubmitted =
        localStorage.getItem('chinmaya_general_enquiry_submitted') === 'true';

      if (!alreadySubmitted) {
        // Delay briefly so initial page paint completes before auto-opening
        const openTimer = setTimeout(() => {
          setIsOpen(true);
          setIsAutoOpened(true);

          autoCloseTimerRef.current = setTimeout(() => {
            setIsOpen(false);
            setIsAutoOpened(false);
          }, 10000);
        }, 1200);

        return () => {
          clearTimeout(openTimer);
          if (autoCloseTimerRef.current) {
            clearTimeout(autoCloseTimerRef.current);
          }
        };
      }
    } catch (e) {
      console.warn('LocalStorage error in FloatingGeneralEnquiry:', e);
    }
  }, []);

  const clearAutoCloseTimer = useCallback(() => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  }, []);

  const handleOpenManually = useCallback(() => {
    clearAutoCloseTimer();
    setIsAutoOpened(false);
    setIsOpen(true);
  }, [clearAutoCloseTimer]);

  const handleClose = useCallback(() => {
    clearAutoCloseTimer();
    setIsOpen(false);
    setIsAutoOpened(false);
  }, [clearAutoCloseTimer]);

  const handleUserInteracted = useCallback(() => {
    clearAutoCloseTimer();
    setIsAutoOpened(false);
  }, [clearAutoCloseTimer]);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={handleOpenManually}
          className="floating-general-enquiry-btn"
          aria-label="Open General Enquiries Form"
          title="General enquiries — Click to submit an enquiry"
        >
          <span className="floating-enquiry-text-top">General</span>
          <span className="floating-enquiry-text-bottom">enquiries</span>
        </button>
      )}

      {isOpen && (
        <GeneralEnquiryPopup
          onClose={handleClose}
          onUserInteracted={handleUserInteracted}
          isAutoOpened={isAutoOpened}
        />
      )}
    </>
  );
};

export default FloatingGeneralEnquiry;
