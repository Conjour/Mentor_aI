import { useState, useEffect } from 'react';

export interface Tool {
  title: string;
  url: string;
  icon: string;
  category: 'main' | 'tools';
}

const RECENT_TOOLS_KEY = 'mentorai_recent_tools';
const PINNED_TOOLS_KEY = 'mentorai_pinned_tools';
const LEGACY_RECENT_KEY = 'wellpath_recent_tools';
const LEGACY_PINNED_KEY = 'wellpath_pinned_tools';
const MAX_RECENT = 6;

export function useRecentTools() {
  const [recentTools, setRecentTools] = useState<Tool[]>([]);
  const [pinnedTools, setPinnedTools] = useState<Tool[]>([]);

  useEffect(() => {
    // Migrate from legacy keys
    const legacyRecent = localStorage.getItem(LEGACY_RECENT_KEY);
    if (legacyRecent && !localStorage.getItem(RECENT_TOOLS_KEY)) {
      localStorage.setItem(RECENT_TOOLS_KEY, legacyRecent);
      localStorage.removeItem(LEGACY_RECENT_KEY);
    }
    
    const legacyPinned = localStorage.getItem(LEGACY_PINNED_KEY);
    if (legacyPinned && !localStorage.getItem(PINNED_TOOLS_KEY)) {
      localStorage.setItem(PINNED_TOOLS_KEY, legacyPinned);
      localStorage.removeItem(LEGACY_PINNED_KEY);
    }

    const stored = localStorage.getItem(RECENT_TOOLS_KEY);
    if (stored) {
      try {
        setRecentTools(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse recent tools', e);
      }
    }

    const pinnedStored = localStorage.getItem(PINNED_TOOLS_KEY);
    if (pinnedStored) {
      try {
        setPinnedTools(JSON.parse(pinnedStored));
      } catch (e) {
        console.error('Failed to parse pinned tools', e);
      }
    }
  }, []);

  const addRecentTool = (tool: Tool) => {
    setRecentTools(prev => {
      const filtered = prev.filter(t => t.url !== tool.url);
      const updated = [tool, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const togglePinTool = (tool: Tool) => {
    setPinnedTools(prev => {
      const isAlreadyPinned = prev.some(t => t.url === tool.url);
      let updated: Tool[];
      
      if (isAlreadyPinned) {
        updated = prev.filter(t => t.url !== tool.url);
      } else {
        updated = [...prev, tool];
      }
      
      localStorage.setItem(PINNED_TOOLS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const isPinned = (url: string) => {
    return pinnedTools.some(t => t.url === url);
  };

  return {
    recentTools,
    pinnedTools,
    addRecentTool,
    togglePinTool,
    isPinned,
  };
}
