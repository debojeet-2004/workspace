import { App } from "octokit";

export const githubApp = new App({
  appId: Number(process.env.GITHUB_APP_ID),
  privateKey: process.env.GITHUB_PRIVATE_KEY!.replace(/\\n/g, "\n"),

  webhooks: {
    secret: process.env.GITHUB_WEBHOOK_SECRET!,
  },
});
