import { useEffect } from "react";

interface SEOHeadProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
  keywords?: string;
}

export function SEOHead({
  title,
  description,
  image = "https://fizzai.net/og-image.png",
  url,
  type = "website",
  keywords,
}: SEOHeadProps) {
  useEffect(() => {
    document.title = title;

    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const attribute = isProperty ? "property" : "name";
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      
      element.setAttribute("content", content);
    };

    const setCanonicalLink = (href: string) => {
      let element = document.querySelector('link[rel="canonical"]');
      
      if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", "canonical");
        document.head.appendChild(element);
      }
      
      element.setAttribute("href", href);
    };

    setMetaTag("description", description);
    
    if (keywords) {
      setMetaTag("keywords", keywords);
    }

    setMetaTag("og:title", title, true);
    setMetaTag("og:description", description, true);
    setMetaTag("og:type", type, true);
    setMetaTag("og:image", image, true);
    
    if (url) {
      setMetaTag("og:url", url, true);
      setCanonicalLink(url);
    }

    setMetaTag("og:site_name", "Fizz AI", true);

    setMetaTag("twitter:card", "summary_large_image");
    setMetaTag("twitter:title", title);
    setMetaTag("twitter:description", description);
    setMetaTag("twitter:image", image);
    
    if (url) {
      setMetaTag("twitter:url", url);
    }

    setMetaTag("robots", "index, follow");
    setMetaTag("author", "Fizz AI");
  }, [title, description, image, url, type, keywords]);

  return null;
}
