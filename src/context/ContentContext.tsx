import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { FALLBACK_CONTENT } from '../data/fallbackContent';
import { loadPublishedContent } from '../lib/contentService';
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
    loadPublishedContent().then((remote) => {
      if (active && remote) {
        setContent(remote);
      }
    });
    return () => {
      active = false;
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
