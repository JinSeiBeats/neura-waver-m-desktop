interface OrganizationJsonLdProps {
  name: string;
  url: string;
  logo?: string;
}

export function OrganizationJsonLd({ name, url, logo }: OrganizationJsonLdProps) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url,
    ...(logo && { logo }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
