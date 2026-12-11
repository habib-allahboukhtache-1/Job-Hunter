import { useEffect } from 'react';

/**
 * Lightweight per-route metadata updater for title, description, and robots.
 */
export default function usePageMeta({ title, description, robots = 'index, follow' }) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');