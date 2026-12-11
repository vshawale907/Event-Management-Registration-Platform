import { useEffect } from 'react';

function setMetaTag(attrName, attrValue, content) {
  if (typeof document === 'undefined') return null;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  let created = false;

  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
    created = true;
  }

  const prevContent = el.getAttribute('content');
  if (content) {
    el.setAttribute('content', content);
  } else {
    el.removeAttribute('content');
  }

  return () => {
    if (created) {
      el.remove();
    } else if (prevContent !== null) {
      el.setAttribute('content', prevContent);
    } else {
      el.removeAttribute('content');
    }
  };
}

export default function useDocumentMeta({
  title,
  description,
  image,
  type = 'website',
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const prevTitle = document.title;
    if (title) {
      document.title = title;
    }

    const cleanups = [
      description ? setMetaTag('name', 'description', description) : null,
      title ? setMetaTag('property', 'og:title', title) : null,
      description ? setMetaTag('property', 'og:description', description) : null,
      image ? setMetaTag('property', 'og:image', image) : null,
      type ? setMetaTag('property', 'og:type', type) : null,
    ].filter(Boolean);

    return () => {
      document.title = prevTitle;
      cleanups.forEach((fn) => fn());
    };
  }, [title, description, image, type]);
}
