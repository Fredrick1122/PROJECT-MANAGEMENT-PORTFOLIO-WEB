import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { FALLBACK_CONTENT } from '../data/fallbackContent';
import { loadPublishedContent } from '../lib/contentService';
import { CONTENT_UPDATED_EVENT } from '../lib/localStore';
import type { PortfolioContent } from '../types/content';

interface ContentContextValue {
  content: PortfolioContent;
  refreshPublishedContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextValue>({
  content: FALLBACK_CONTENT,
  refreshPublishedContent: async () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(FALLBACK_CONTENT);

  const refreshPublishedContent = useCallback(async () => {
    const remote = await loadPublishedContent();
    if (remote) {
      setContent(remote);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      loadPublishedContent().then((remote) => {
        if (active && remote) {
          setContent(remote);
        }
      });
    };
    sync();

    const handleLocalUpdate = () => sync();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'gabriel_portfolio_content_v1') {
        sync();
      }
    };

    window.addEventListener(CONTENT_UPDATED_EVENT, handleLocalUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      active = false;
      window.removeEventListener(CONTENT_UPDATED_EVENT, handleLocalUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return (
    <ContentContext.Provider value={{ content, refreshPublishedContent }}>
      {children}
    </ContentContext.Provider>
  );
}

export function usePortfolioContent() {
  return useContext(ContentContext);
}
