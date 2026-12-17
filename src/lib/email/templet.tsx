
import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "react-email";

type ProjectInviteEmailProps = {
  inviterName: string;
  projectName: string;
  role: string;
  acceptUrl: string;
  expiresInDays?: number;
};

const roleLabels: Record<string, string> = {
  project_manager: "Project Manager",
  developer: "Developer",
  viewer: "Viewer",
};

export function ProjectInviteEmail({
  inviterName,
  projectName,
  role,
  acceptUrl,
  expiresInDays = 7,
}: ProjectInviteEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>
        {inviterName} invited you to collaborate on {projectName} in Workspace.
      </Preview>

      <Body style={styles.body}>
        <Container style={styles.container}>

          {/* Brand */}
          <Section style={styles.brandSection}>
            <Text style={styles.brand}>
              <span style={styles.brandIcon}>W</span>
              Workspace
            </Text>
          </Section>

          {/* Main Card */}
          <Section style={styles.card}>

            <Text style={styles.eyebrow}>
              PROJECT INVITATION
            </Text>

            <Text style={styles.heading}>
              You're invited to collaborate.
            </Text>

            <Text style={styles.description}>
              <strong style={styles.strong}>{inviterName}</strong>{" "}
              has invited you to join their project on Workspace.
              Collaborate with your team, manage tasks, and get things done together.
            </Text>

            {/* Project Details */}
            <Section style={styles.projectBox}>
              <Text style={styles.detailLabel}>
                PROJECT
              </Text>

              <Text style={styles.projectName}>
                {projectName}
              </Text>

              <Hr style={styles.innerHr} />

              <Text style={styles.detailLabel}>
                YOUR ROLE
              </Text>

              <Text style={styles.roleValue}>
                {roleLabels[role] ?? role}
              </Text>
            </Section>

            {/* CTA */}
            <Section style={styles.buttonSection}>
              <Button href={acceptUrl} style={styles.button}>
                Accept invitation →
              </Button>
            </Section>

            <Text style={styles.expiry}>
              This invitation expires in{" "}
              <strong>{expiresInDays} days.</strong>
            </Text>

            <Text style={styles.notice}>
              Make sure to sign in using the Google account
              associated with this email address.
            </Text>

          </Section>

          {/* Footer */}
          <Section style={styles.footerSection}>
            <Text style={styles.footerTitle}>
              Need help?
            </Text>

            <Text style={styles.footerText}>
              If the button doesn't work, copy and paste
              the following link into your browser:
            </Text>

            <Text style={styles.link}>
              {acceptUrl}
            </Text>

            <Hr style={styles.footerHr} />

            <Text style={styles.footerText}>
              If you weren't expecting this invitation,
              you can safely ignore this email.
            </Text>

            <Text style={styles.copyright}>
              © {new Date().getFullYear()} Workspace. All rights reserved.
            </Text>
          </Section>

        </Container>
      </Body>
    </Html>
  );
}

export default ProjectInviteEmail;

const styles = {
  body: {
    backgroundColor: "#f5f6fa",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    margin: 0,
    padding: "40px 16px",
  },

  container: {
    maxWidth: "520px",
    margin: "0 auto",
  },

  brandSection: {
    padding: "0 0 22px",
  },

  brand: {
    fontSize: "21px",
    fontWeight: 750,
    color: "#17172b",
    margin: 0,
    letterSpacing: "-0.6px",
  },

  brandIcon: {
    display: "inline-block",
    backgroundColor: "#5546e8",
    color: "#ffffff",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: 700,
    padding: "5px 9px",
    marginRight: "9px",
  },

  card: {
    backgroundColor: "#ffffff",
    border: "1px solid #e8e9f0",
    borderRadius: "14px",
    padding: "34px 32px",
  },

  eyebrow: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.3px",
    color: "#6556e8",
    margin: "0 0 14px",
  },

  heading: {
    fontSize: "26px",
    lineHeight: "34px",
    fontWeight: 700,
    letterSpacing: "-0.8px",
    color: "#17172b",
    margin: "0 0 14px",
  },

  description: {
    fontSize: "14px",
    lineHeight: "23px",
    color: "#626477",
    margin: "0 0 26px",
  },

  strong: {
    color: "#25253b",
    fontWeight: 650,
  },

  projectBox: {
    backgroundColor: "#f8f8fc",
    border: "1px solid #ebebf3",
    borderRadius: "10px",
    padding: "18px 20px",
    marginBottom: "26px",
  },

  detailLabel: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1px",
    color: "#9293a5",
    margin: "0 0 7px",
  },

  projectName: {
    fontSize: "16px",
    fontWeight: 650,
    lineHeight: "23px",
    color: "#24243a",
    margin: "0",
    wordBreak: "break-word" as const,
  },

  innerHr: {
    borderColor: "#e8e8f0",
    margin: "15px 0",
  },

  roleValue: {
    display: "inline-block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#5144cf",
    backgroundColor: "#eeecff",
    borderRadius: "6px",
    padding: "6px 10px",
    margin: 0,
  },

  buttonSection: {
    textAlign: "center" as const,
    margin: "0 0 20px",
  },

  button: {
    backgroundColor: "#5546e8",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 650,
    borderRadius: "8px",
    padding: "14px 28px",
    textDecoration: "none",
    textAlign: "center" as const,
  },

  expiry: {
    fontSize: "12px",
    lineHeight: "19px",
    color: "#77788b",
    textAlign: "center" as const,
    margin: "0 0 7px",
  },

  notice: {
    fontSize: "12px",
    lineHeight: "19px",
    color: "#999aaa",
    textAlign: "center" as const,
    margin: 0,
  },

  footerSection: {
    padding: "24px 8px 0",
  },

  footerTitle: {
    fontSize: "13px",
    fontWeight: 650,
    color: "#45465a",
    margin: "0 0 7px",
  },

  footerText: {
    fontSize: "11px",
    lineHeight: "18px",
    color: "#9293a3",
    margin: "0 0 8px",
  },

  link: {
    fontSize: "11px",
    lineHeight: "18px",
    color: "#5546e8",
    wordBreak: "break-all" as const,
    margin: "0 0 16px",
  },

  footerHr: {
    borderColor: "#e5e6ed",
    margin: "0 0 15px",
  },

  copyright: {
    fontSize: "10px",
    color: "#b0b1bd",
    textAlign: "center" as const,
    margin: "20px 0 0",
  },
};
