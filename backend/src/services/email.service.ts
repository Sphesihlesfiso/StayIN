import { mailTrapClient, sender } from "../config/mailtrap";

import { getPropertyShareUrl } from "../utils/propertyShareUrl";
interface PropertyMatchEmailData {
  email: string;
  username: string;
  propertyId: number;
  propertyTitle: string;
  province: string;
  town: string;
  monthlyRent: number | string;
  matchScore: number;
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

export const sendPropertyMatchEmail = async (
  data: PropertyMatchEmailData
): Promise<void> => {
  const frontendUrl = process.env.FRONTEND_URL;

 const propertyUrl = getPropertyShareUrl(data.propertyId);

  const username = escapeHtml(data.username);
  const propertyTitle = escapeHtml(data.propertyTitle);
  const province = escapeHtml(data.province);
  const town = escapeHtml(data.town);
  const rent = escapeHtml(String(data.monthlyRent));

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:30px;background:#f4f6f4;font-family:Arial,sans-serif;color:#26352b;">
        <div style="max-width:560px;margin:auto;background:#ffffff;padding:32px;border-radius:12px;">
          <h2 style="color:#536b58;">StayIn</h2>

          <h3>Hello ${username},</h3>

          <p>
            We found a property that matches your accommodation search preferences.
          </p>

          <div style="background:#f4f6f4;padding:20px;border-radius:8px;">
            <h3>${propertyTitle}</h3>
            <p><strong>Location:</strong> ${town}, ${province}</p>
            <p><strong>Monthly rent:</strong> R${rent}</p>
            <p><strong>Match score:</strong> ${data.matchScore}%</p>
          </div>

          <p style="margin-top:24px;">
            <a
              href="${propertyUrl}"
              style="display:inline-block;background:#536b58;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:6px;"
            >
              View Property
            </a>
          </p>

          <p style="font-size:12px;color:#777;margin-top:30px;">
            You received this email because you enabled property-match email
            notifications in your StayIn account.
          </p>
        </div>
      </body>
    </html>
  `;

  await mailTrapClient.send({
    from: sender,
    to: [{ email: data.email }],
    subject: `A property matches your StayIn preferences`,
    html,
  });
};
interface RoommateInterestEmailData {
  email: string;
  username: string;
  senderUsername: string;
  message?: string | null;
}

interface RoommateMatchEmailData {
  email: string;
  username: string;
  roommateUsername: string;
}

const getStayInUrl = (): string =>
  (process.env.FRONTEND_URL || "https://www.stay-in.co.za").replace(
    /\/$/,
    "",
  );

export const sendRoommateInterestEmail = async (
  data: RoommateInterestEmailData,
): Promise<void> => {
  const username = escapeHtml(data.username);
  const senderUsername = escapeHtml(data.senderUsername);
  const message = data.message
    ? escapeHtml(data.message)
    : null;

  const appUrl = getStayInUrl();

  const messageSection = message
    ? `
      <div style="background:#f4f6f4;padding:16px;border-radius:8px;margin-top:16px;">
        <strong>Message:</strong>
        <p>${message}</p>
      </div>
    `
    : "";

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:30px;background:#f4f6f4;font-family:Arial,sans-serif;color:#26352b;">
        <div style="max-width:560px;margin:auto;background:#ffffff;padding:32px;border-radius:12px;">
          <h2 style="color:#536b58;">StayIn</h2>

          <h3>Hello ${username},</h3>

          <p>
            <strong>${senderUsername}</strong> is interested
            in becoming your roommate!
          </p>

          ${messageSection}

          <p style="margin-top:24px;">
            Sign in to StayIn to review and respond to this request.
          </p>

          <a
            href="${appUrl}"
            style="display:inline-block;background:#536b58;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:6px;"
          >
            View Request
          </a>

          <p style="font-size:12px;color:#777;margin-top:30px;">
            You received this email because you enabled email notifications
            in your StayIn account.
          </p>
        </div>
      </body>
    </html>
  `;

  await mailTrapClient.send({
    from: sender,
    to: [{ email: data.email }],
    subject: `${data.senderUsername} is interested in becoming your roommate`,
    html,
  });
};

export const sendRoommateMatchEmail = async (
  data: RoommateMatchEmailData,
): Promise<void> => {
  const username = escapeHtml(data.username);
  const roommateUsername = escapeHtml(data.roommateUsername);

  const appUrl = getStayInUrl();

  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:30px;background:#f4f6f4;font-family:Arial,sans-serif;color:#26352b;">
        <div style="max-width:560px;margin:auto;background:#ffffff;padding:32px;border-radius:12px;">
          <h2 style="color:#536b58;">StayIn</h2>

          <h3>Hello ${username},</h3>

          <p>
            Great news! Your roommate request has been accepted.
          </p>

          <div style="background:#f4f6f4;padding:20px;border-radius:8px;">
            <h3>You matched with ${roommateUsername}.</h3>
            <p>
              You can now view your roommate match and access
              their contact information through StayIn.
            </p>
          </div>

          <p style="margin-top:24px;">
            <a
              href="${appUrl}"
              style="display:inline-block;background:#536b58;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:6px;"
            >
              View Your Match
            </a>
          </p>

          <p style="font-size:12px;color:#777;margin-top:30px;">
            You received this email because you enabled email notifications
            in your StayIn account.
          </p>
        </div>
      </body>
    </html>
  `;

  await mailTrapClient.send({
    from: sender,
    to: [{ email: data.email }],
    subject: "You have a new roommate match on StayIn!",
    html,
  });
};