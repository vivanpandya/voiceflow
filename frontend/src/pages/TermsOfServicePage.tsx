import LegalPage, {
  type LegalSection,
} from "../components/legal/LegalPage";

const sections: LegalSection[] = [
  {
    title: "Acceptance of Terms",
    content:
      "By accessing or using VoiceFlow, you agree to these Terms of Service. The developer must identify the legal entity operating the service and update these terms to comply with applicable law before production use.",
  },
  {
    title: "Description of the Service",
    content:
      "VoiceFlow provides a workspace intended to help users configure and generate speech from written text. Available features may change depending on the application's configuration.",
  },
  {
    title: "Acceptable Use",
    content:
      "You must use the service lawfully and must not use it to violate rights, circumvent safeguards, distribute harmful material or interfere with the service or other users.",
  },
  {
    title: "User Responsibilities",
    content:
      "You are responsible for the text and instructions you submit, the way you use generated audio, and ensuring that your use complies with applicable laws and any permissions required for your content.",
  },
  {
    title: "Generated Content",
    content:
      "Generated audio may be affected by the source text, selected settings and configured providers. Before relying on generated output, review it for accuracy, suitability and any required permissions.",
  },
  {
    title: "Intellectual Property",
    content:
      "Ownership and licensing terms for the application, user input and generated output must be specified by the developer before production. Do not assume that generated output is free of third-party rights.",
  },
  {
    title: "Third-Party Services",
    content:
      "VoiceFlow may use third-party services depending on its configuration. Their separate terms, policies and technical limitations may apply to relevant parts of the service.",
  },
  {
    title: "Service Availability",
    content:
      "The service may be changed, interrupted or unavailable at times due to maintenance, provider dependencies or other circumstances. Any commitments on availability should be stated only if they are actually offered.",
  },
  {
    title: "Disclaimer",
    content:
      "To the extent permitted by law, the developer should define the applicable disclaimers for the service. This template does not make a specific warranty or disclaimer on the developer's behalf.",
  },
  {
    title: "Limitation of Liability",
    content:
      "Any limitation of liability must be tailored to the applicable law, business model and service risks. The developer should obtain legal review before inserting final limitation language.",
  },
  {
    title: "Changes to the Terms",
    content:
      "These terms may be updated as the service evolves. Material changes should be communicated in a manner appropriate to the service and applicable law, with the effective date updated accordingly.",
  },
  {
    title: "Contact",
    content:
      "Questions about these terms should be sent to [insert legal contact email or mailing address]. Replace this placeholder with an active, monitored contact method before production.",
  },
];

function TermsOfServicePage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      introduction="These terms provide a neutral starting point for using VoiceFlow. They must be reviewed and customized to reflect the actual service, business and jurisdiction before publication."
      sections={sections}
    />
  );
}

export default TermsOfServicePage;
