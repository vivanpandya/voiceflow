import LegalPage, {
  type LegalSection,
} from "../components/legal/LegalPage";

const sections: LegalSection[] = [
  {
    title: "Introduction",
    content:
      "This Privacy Policy describes how VoiceFlow may handle information when you use the service. The developer must update this policy with the applicable business identity, contact details and actual processing practices before production use.",
  },
  {
    title: "Information We Collect",
    content:
      "VoiceFlow may receive text, voice configuration choices and related requests that you provide while using speech-generation features. The exact information collected depends on the features and services configured by the application.",
  },
  {
    title: "How We Use Information",
    content:
      "Information provided through the workspace may be used to deliver requested speech generation, maintain the service and address support or security needs. Update this section if other uses are introduced.",
  },
  {
    title: "Audio and Text Processing",
    content:
      "VoiceFlow may process text provided by the user for the purpose of generating speech. The exact storage and processing behavior depends on the services configured by the application.",
  },
  {
    title: "Data Storage",
    content:
      "This application does not state a specific storage practice here. The developer must identify any databases, cloud storage, logs or other systems that retain personal information before publishing this policy.",
  },
  {
    title: "Cookies and Local Storage",
    content:
      "VoiceFlow does not make a claim here about cookies or local storage. If these technologies are added, describe their purpose, duration and available user controls in this section.",
  },
  {
    title: "Third-Party Services",
    content:
      "VoiceFlow may rely on third-party infrastructure or speech-generation providers depending on its configuration. Before production, list each relevant provider and link to its privacy information where appropriate.",
  },
  {
    title: "Data Security",
    content:
      "Reasonable safeguards should be selected for the information the service processes. No security method is absolute, and this statement must be updated to accurately reflect the safeguards actually in place.",
  },
  {
    title: "Data Retention",
    content:
      "Retention periods have not been specified for this application. Before production, define how long text, generated audio, account information, logs and backups are retained, if applicable.",
  },
  {
    title: "User Rights",
    content:
      "Applicable laws may provide users with rights concerning their information, such as access, correction, deletion or objection. The developer should provide a verified contact method and procedures for handling requests.",
  },
  {
    title: "Children's Privacy",
    content:
      "VoiceFlow is not described here as being directed to children. Before production, the developer must determine the intended audience and comply with any age-related requirements that apply.",
  },
  {
    title: "Changes to This Privacy Policy",
    content:
      "This policy may change as the service evolves. Material updates should be communicated in a manner appropriate to the service and applicable law, with the effective date updated accordingly.",
  },
  {
    title: "Contact",
    content:
      "Privacy questions should be sent to [insert privacy contact email or mailing address]. Replace this placeholder with an active, monitored contact method before production.",
  },
];

function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      introduction="This page provides a transparent, adaptable framework for VoiceFlow's privacy practices. It must be customized to match the service actually offered."
      sections={sections}
    />
  );
}

export default PrivacyPolicyPage;
