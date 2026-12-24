// Données structurées pour les moteurs de recherche. « < » est échappé pour ne jamais fermer la balise.
export const Donnees = ({ d }: { d: Record<string, unknown> }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...d }).replace(/</g, "\\u003c") }} />;
