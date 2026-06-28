import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIsMobile } from './useIsMobile';
import { isNativeApp } from '../utils/config';

export function useMobileShopRedirect() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const shouldRedirect = isNativeApp || isMobile;
    if (!shouldRedirect || location.pathname !== '/') return;

    const hash = window.location.hash.replace('#', '');
    if (!hash || hash === 'menu') {
      navigate('/menu', { replace: true });
    }
  }, [isMobile, location.pathname, navigate]);
}
